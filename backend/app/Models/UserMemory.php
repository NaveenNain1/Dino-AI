<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserMemory extends Model
{
    //
    protected $fillable = ['user_id','category', 'memory'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
