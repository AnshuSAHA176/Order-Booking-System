package main

import (
	"context"
	"log"
	"net/http"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/config"
	"github.com/AnshuSAHA176/movie-order-system/src/pkg/database"
	"github.com/gin-gonic/gin"
)

func main() {
	cfg := config.Load()
	pool, err := database.NewPool(context.Background(),cfg.Databaseurl)
	if err!=nil{
		log.Fatalf("db connection failed: %v",err)
	}
	defer pool.Close()
	route:= gin.Default()
	route.SetTrustedProxies(nil)
	route.GET("/health",func(ctx *gin.Context) {
		if err:= pool.Ping(ctx.Request.Context()); err!=nil{
			return
		}
		ctx.JSON(http.StatusOK,gin.H{"status":"ok"})

	})
	log.Printf("listening on :%s", cfg.Port)
	log.Fatal(route.Run(":" + cfg.Port))
}
