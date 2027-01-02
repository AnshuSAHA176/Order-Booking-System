package main

import (
	"github.com/gin-contrib/gzip"
	"context"
	"errors"
	"log"
	"net/http"
	"os/signal"
	"syscall"
	"time"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/config"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/handler"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/middleware"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/repository"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/routes"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/service"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/sse"
	"github.com/AnshuSAHA176/movie-order-system/src/pkg/database"
	"github.com/AnshuSAHA176/movie-order-system/src/pkg/redis"
	"github.com/gin-gonic/gin"
)

func main() {
	cfg := config.Load()
	pool, err := database.NewPool(context.Background(), cfg.Databaseurl)
	if err != nil {
		log.Fatalf("db connection failed: %v", err)
	}
	defer pool.Close()
	rdb, err := redis.NewClint(cfg.RedisURL)
	if err != nil {
		log.Fatalf("redis connection failed: %v", err)
	}
	defer rdb.Close()

	// BROKER

	broker := sse.NewBroker()
	// WIRES STAFF
	staffRepo := repository.NewStaffRepository(pool)
	staffSvc := service.NewStaffService(staffRepo, cfg.JwtSecret)
	staffHandler := handler.NewStaffHandler(staffSvc)

	//WIRES TABLE

	tableRepo := repository.NewTableRepository(pool)
	tableService := service.NewTableService(tableRepo)
	tableHandler := handler.NewTableHandler(tableService)

	// WIRES MENU

	menuRepo := repository.NewMenuRepository(pool)
	menuSvc := service.NewMenuService(menuRepo)
	menuHandler := handler.NewMenuHandler(menuSvc, rdb)
	// WIRED ORDER

	orderRepo := repository.NewOrderRepository(pool)
	orderSvc := service.NewOrderService(
		orderRepo,
		tableRepo,
		menuRepo,
		broker,
		cfg.ResturantLat,
		cfg.ResturantLng,
		cfg.GeofenceRadiusMeters,
		cfg.GstRatePercent,
		cfg.RestaurantName,
		cfg.RestaurantGSTIN,
	)
	orderHandler := handler.NewOrderHandler(orderSvc, broker,rdb)
	// WIRED DASHBOARD

	dashboardRepo := repository.NewDashboardRepository(pool)
	dashboardService := service.NewDashboardService(dashboardRepo)
	dashboardHandler := handler.NewDashboardHandler(dashboardService)

	route := gin.Default()
	route.Use(gzip.Gzip(gzip.DefaultCompression,gzip.WithExcludedPaths([]string{"/api/v1/orders/stream"})))
	route.Use(middleware.CORS(cfg.AllowedOrigins))
	route.GET("/health", func(ctx *gin.Context) {
		if err := pool.Ping(ctx.Request.Context()); err != nil {
			return
		}
		ctx.JSON(http.StatusOK, gin.H{"status": "ok"})

	})
	routes.Setup(
		route,
		staffHandler,
		tableHandler,
		menuHandler,
		orderHandler,
		dashboardHandler,
		cfg.JwtSecret)

	srv := &http.Server{
		Addr:    ":" + cfg.Port,
		Handler: route,
	}
	go func() {
		log.Printf("server listening on :%s", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("listen error: %v", err)
		}

	}()

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()
	<-ctx.Done()
	log.Println("shutting down gracefully...")
	broker.Close()
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Printf("forced shutdown error: %v", err)
	}
	log.Println("server exited cleanly")
}
