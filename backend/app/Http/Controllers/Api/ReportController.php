<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Bill;
use App\Models\Expense;
use App\Models\House;
use App\Models\Payment;
use App\Models\Resident;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class ReportController extends Controller
{
    public function dashboard(Request $request)
    {
        $month = $request->query('month');
        $year = $request->query('year');

        $paymentQuery = Payment::query();
        $expenseQuery = Expense::query();

        if ($request->filled('month')) {
            $paymentQuery->whereMonth('payment_date', $month);
            $expenseQuery->whereMonth('expense_date', $month);
        }

        if ($request->filled('year')) {
            $paymentQuery->whereYear('payment_date', $year);
            $expenseQuery->whereYear('expense_date', $year);
        }

        $periodIncome = $paymentQuery->sum('total_amount');
        $periodExpense = $expenseQuery->sum('amount');
        $periodBalance = $periodIncome - $periodExpense;
        $cumulativeBalance = $this->cumulativeBalanceUntil(
            $request->filled('year') ? (int) $year : null,
            $request->filled('month') ? (int) $month : null,
        );

        $data = [
            'total_houses' => House::count(),
            'occupied_houses' => House::where('status', 'occupied')->count(),
            'empty_houses' => House::where('status', 'empty')->count(),
            'total_residents' => Resident::count(),
            'permanent_residents' => Resident::where('resident_status', 'permanent')->count(),
            'contract_residents' => Resident::where('resident_status', 'contract')->count(),

            'unpaid_bills' => Bill::where('status', 'unpaid')->count(),
            'unpaid_amount' => Bill::where('status', 'unpaid')->sum('amount'),

            'period_income' => $periodIncome,
            'period_expense' => $periodExpense,
            'period_balance' => $periodBalance,
            'cumulative_income' => $cumulativeBalance['income'],
            'cumulative_expense' => $cumulativeBalance['expense'],
            'cumulative_balance' => $cumulativeBalance['balance'],

            'monthly_income' => $periodIncome,
            'monthly_expense' => $periodExpense,
            'monthly_balance' => $periodBalance,

            'period' => [
                'month' => $request->filled('month') ? (int) $month : null,
                'year' => $request->filled('year') ? (int) $year : null,
            ],
        ];

        return response()->json([
            'message' => 'Data dashboard berhasil diambil.',
            'data' => $data,
        ]);
    }

    public function monthly(Request $request)
    {
        $validated = $request->validate([
            'month' => ['required', 'integer', 'between:1,12'],
            'year' => ['required', 'integer', 'min:2000', 'max:2100'],
        ]);

        $month = $validated['month'];
        $year = $validated['year'];

        $payments = Payment::with([
            'house',
            'resident',
            'paymentDetails.bill.feeType',
        ])
            ->whereMonth('payment_date', $month)
            ->whereYear('payment_date', $year)
            ->orderByDesc('id')
            ->get();

        $expenses = Expense::whereMonth('expense_date', $month)
            ->whereYear('expense_date', $year)
            ->orderByDesc('id')
            ->get();

        $totalIncome = $payments->sum('total_amount');
        $totalExpense = $expenses->sum('amount');
        $periodBalance = $totalIncome - $totalExpense;
        $cumulativeBalance = $this->cumulativeBalanceUntil((int) $year, (int) $month);

        return response()->json([
            'message' => 'Laporan bulanan berhasil diambil.',
            'data' => [
                'period' => [
                    'month' => (int) $month,
                    'year' => (int) $year,
                ],
                'summary' => [
                    'total_income' => $totalIncome,
                    'total_expense' => $totalExpense,
                    'balance' => $periodBalance,
                    'period_balance' => $periodBalance,
                    'ending_balance' => $cumulativeBalance['balance'],
                    'cumulative_income' => $cumulativeBalance['income'],
                    'cumulative_expense' => $cumulativeBalance['expense'],
                ],
                'incomes' => $payments,
                'expenses' => $expenses,
            ],
        ]);
    }

    public function yearly(Request $request)
    {
        $validated = $request->validate([
            'year' => ['required', 'integer', 'min:2000', 'max:2100'],
        ]);

        $year = $validated['year'];
        $monthlyReports = [];
        $openingBalance = $this->cumulativeBalanceBeforeYear((int) $year);
        $runningBalance = $openingBalance;

        for ($month = 1; $month <= 12; $month++) {
            $income = Payment::whereMonth('payment_date', $month)
                ->whereYear('payment_date', $year)
                ->sum('total_amount');

            $expense = Expense::whereMonth('expense_date', $month)
                ->whereYear('expense_date', $year)
                ->sum('amount');

            $monthlyBalance = $income - $expense;
            $runningBalance += $monthlyBalance;

            $monthlyReports[] = [
                'month' => $month,
                'income' => $income,
                'expense' => $expense,
                'monthly_balance' => $monthlyBalance,
                'ending_balance' => $runningBalance,
            ];
        }

        $totalIncome = collect($monthlyReports)->sum('income');
        $totalExpense = collect($monthlyReports)->sum('expense');
        $yearBalance = $totalIncome - $totalExpense;

        return response()->json([
            'message' => 'Laporan tahunan berhasil diambil.',
            'data' => [
                'year' => (int) $year,
                'summary' => [
                    'total_income' => $totalIncome,
                    'total_expense' => $totalExpense,
                    'year_balance' => $yearBalance,
                    'opening_balance' => $openingBalance,
                    'ending_balance' => $runningBalance,
                ],
                'monthly_reports' => $monthlyReports,
            ],
        ]);
    }

    private function cumulativeBalanceUntil(?int $year, ?int $month): array
    {
        $paymentQuery = Payment::query();
        $expenseQuery = Expense::query();

        if ($year && $month) {
            $endDate = Carbon::create($year, $month, 1)->endOfMonth()->toDateString();
            $paymentQuery->whereDate('payment_date', '<=', $endDate);
            $expenseQuery->whereDate('expense_date', '<=', $endDate);
        } elseif ($year) {
            $endDate = Carbon::create($year, 12, 31)->toDateString();
            $paymentQuery->whereDate('payment_date', '<=', $endDate);
            $expenseQuery->whereDate('expense_date', '<=', $endDate);
        }

        $income = $paymentQuery->sum('total_amount');
        $expense = $expenseQuery->sum('amount');

        return [
            'income' => $income,
            'expense' => $expense,
            'balance' => $income - $expense,
        ];
    }

    private function cumulativeBalanceBeforeYear(int $year): int
    {
        $startDate = Carbon::create($year, 1, 1)->toDateString();
        $income = Payment::whereDate('payment_date', '<', $startDate)->sum('total_amount');
        $expense = Expense::whereDate('expense_date', '<', $startDate)->sum('amount');

        return $income - $expense;
    }
}
