<?php

namespace App\Helpers;

class Geo
{
    public const MAX_RADIUS_KM = 15.0;

    /**
     * Calculate great-circle distance in kilometers between two coordinates.
     */
    public static function haversineKm(float $lat1, float $lon1, float $lat2, float $lon2): float
    {
        $earthRadiusKm = 6371.0;
        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);

        $a = sin($dLat / 2) ** 2
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLon / 2) ** 2;

        $c = 2 * asin(min(1.0, sqrt($a)));
        return round($earthRadiusKm * $c, 2);
    }
}
