<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClientError extends Model
{
    protected $fillable = [
        'type',
        'message',
        'source',
        'line',
        'column',
        'url',
        'path',
        'stack',
        'user_agent',
        'user_id',
        'visitor_hash',
        'occurrences',
        'last_seen_at',
    ];

    protected function casts(): array
    {
        return [
            'last_seen_at' => 'datetime',
            'line' => 'integer',
            'column' => 'integer',
            'occurrences' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
