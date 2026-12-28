package config

import (
	"log"
	"os"
	"strconv"
	"strings"

	"github.com/joho/godotenv"
)

type Config struct {
	Port                 string
	Databaseurl          string
	JwtSecret            string
	RedisUrl             string
	ResturantLat         float64
	ResturantLng         float64
	GeofenceRadiusMeters float64
	AllowedOrigins       []string
	RestaurantGSTIN      string
	RestaurantName       string
	GstRatePercent       float64
	RedisURL             string
}

func Load() Config {
	if err := godotenv.Load(".env"); err != nil {
		log.Println("warning: .env file not loaded:", err)
	}
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	dbUrl := os.Getenv("DATABASE_URL")
	if dbUrl == "" {
		log.Fatal("DATABASE_URL is required")
	}
	redisUrl := os.Getenv("REDIS_URL")
	restaurantLat, _ := strconv.ParseFloat(os.Getenv("RESTAURANT_LAT"), 64)
	restaurantLng, _ := strconv.ParseFloat(os.Getenv("RESTAURANT_LNG"), 64)
	geofenceRadius, _ := strconv.ParseFloat(os.Getenv("GEOFENCE_RADIUS_METERS"), 64)
	gstRatePercent, _ := strconv.ParseFloat(os.Getenv("GST_RATE_PERCENT"), 64)
	rowOrigins := os.Getenv("ALLOWED_ORIGINS")
	var allowedOrigins []string
	for _, o := range strings.Split(rowOrigins, ",") {
		if trimmed := strings.TrimSpace(o); trimmed != "" {
			allowedOrigins = append(allowedOrigins, trimmed)
		}
	}
	return Config{
		Databaseurl:          dbUrl,
		Port:                 port,
		RedisUrl:             redisUrl,
		JwtSecret:            os.Getenv("JWT_SECRET"),
		ResturantLat:         restaurantLat,
		ResturantLng:         restaurantLng,
		GeofenceRadiusMeters: geofenceRadius,
		AllowedOrigins:       allowedOrigins,
		RestaurantGSTIN:      os.Getenv("RESTAURANT_GSTIN"),
		RestaurantName:       os.Getenv("RESTAURANT_NAME"),
		GstRatePercent:       gstRatePercent,
		RedisURL:             os.Getenv("RedisURL"),
	}

}
