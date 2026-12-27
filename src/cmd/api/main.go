package main

import (
	"context"
	"log"
	"net/http"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/config"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/handler"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/middleware"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/repository"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/routes"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/service"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/sse"
	"github.com/AnshuSAHA176/movie-order-system/src/pkg/database"
	"github.com/gin-gonic/gin"
)

func main() {
	cfg := config.Load()
	pool, err := database.NewPool(context.Background(), cfg.Databaseurl)
	if err != nil {
		log.Fatalf("db connection failed: %v", err)
	}
	defer pool.Close()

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
	menuHandler := handler.NewMenuHandler(menuSvc)
	// WIRED ORDER

	orderRepo := repository.NewOrderRepository(pool)
	orderSvc := service.NewOrderService(orderRepo, tableRepo, menuRepo, broker, cfg.ResturantLat, cfg.ResturantLng, cfg.GeofenceRadiusMeters)
	orderHandler := handler.NewOrderHandler(orderSvc, broker)
	// WIRED DASHBOARD

	dashboardRepo := repository.NewDashboardRepository(pool)
	dashboardService := service.NewDashboardService(dashboardRepo)
	dashboardHandler := handler.NewDashboardHandler(dashboardService)

	route := gin.Default()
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
	log.Printf("listening on :%s", cfg.Port)
	log.Fatal(route.Run(":" + cfg.Port))
}
