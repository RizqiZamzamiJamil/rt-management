<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class House extends Model
{
    protected $fillable = [
        'house_number',
        'block',
        'address',
        'status',
    ];

    public function houseResidents(): HasMany
    {
        return $this->hasMany(HouseResident::class);
    }

    public function currentHouseResident(): HasOne
    {
        return $this->hasOne(HouseResident::class)->whereNull('end_date');
    }

    public function bills(): HasMany
    {
        return $this->hasMany(Bill::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
}