<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use Illuminate\Http\Request;

class ExpenseController extends Controller
{
    private array $expenseCategories = [
        'cleaning',
        'security',
        'maintenance',
        'operational',
        'facility',
        'other',
    ];

    public function index(Request $request)
    {
        $query = Expense::query()->orderByDesc('id');

        if ($request->filled('month')) {
            $query->whereMonth('expense_date', $request->month);
        }

        if ($request->filled('year')) {
            $query->whereYear('expense_date', $request->year);
        }

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($builder) use ($search) {
                $builder->where('title', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('amount', 'like', "%{$search}%");
            });
        }

        $expenses = $query->get();

        return response()->json([
            'message' => 'Data pengeluaran berhasil diambil.',
            'data' => $expenses,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'in:' . implode(',', $this->expenseCategories)],
            'description' => ['nullable', 'string'],
            'expense_date' => ['required', 'date'],
            'amount' => ['required', 'integer', 'min:0'],
        ]);

        $expense = Expense::create($validated);

        return response()->json([
            'message' => 'Data pengeluaran berhasil ditambahkan.',
            'data' => $expense,
        ], 201);
    }

    public function show(Expense $expense)
    {
        return response()->json([
            'message' => 'Detail pengeluaran berhasil diambil.',
            'data' => $expense,
        ]);
    }

    public function update(Request $request, Expense $expense)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'in:' . implode(',', $this->expenseCategories)],
            'description' => ['nullable', 'string'],
            'expense_date' => ['required', 'date'],
            'amount' => ['required', 'integer', 'min:0'],
        ]);

        $expense->update($validated);

        return response()->json([
            'message' => 'Data pengeluaran berhasil diperbarui.',
            'data' => $expense,
        ]);
    }

    public function destroy(Expense $expense)
    {
        $expense->delete();

        return response()->json([
            'message' => 'Data pengeluaran berhasil dihapus.',
        ]);
    }
}