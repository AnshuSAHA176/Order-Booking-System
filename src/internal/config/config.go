package config

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

type Config struct{
	Port string
	Databaseurl string
	JwtSecret  string
	RedisUrl  string
	ResturantLat string
	ResturantLng string
	GeofenceRadiusMeters string

}


func Load() Config{
	if err:= godotenv.Load(".env"); err != nil{
		log.Println("warning: .env file not loaded:", err)
	}
	port:= os.Getenv("PORT")
	if port == ""{
		port = "8080"
	}


	dbUrl:=os.Getenv("DATABASE_URL")
	if dbUrl==""{
		log.Fatal("DATABASE_URL is required")
	}
	redisUrl:=os.Getenv("REDIS_URL")
	return  Config{
		Databaseurl: dbUrl,
		Port: port,
		RedisUrl: redisUrl,
		JwtSecret: os.Getenv("JWT_SECRET"),
		ResturantLat: os.Getenv("RESTAURANT_LAT"),
		ResturantLng: os.Getenv("RESTAURANT_LNG"),
		GeofenceRadiusMeters: os.Getenv("GEOFENCE_RADIUS_METERS"),
	}

}