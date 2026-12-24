package main

import (
	"context"
	"log"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/config"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/repository"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/service"
	"github.com/AnshuSAHA176/movie-order-system/src/pkg/database"
)

func main(){
	cfg:=config.Load()
	pool,err:= database.NewPool(context.Background(),cfg.Databaseurl)
	if err != nil{
		log.Fatalf("db connection failed: %v",err)

	}
	defer pool.Close()

	repo:= repository.NewStaffRepository(pool)
	svc:=service.NewStaffService(repo,cfg.JwtSecret)
	user,err:= svc.Create(
		context.Background(),
		"anshu",
		"a@gmail.com",
		"12345678",
		"admin",
	)
	if err!=nil{
		log.Fatalf("failed to create admin: %v", err)
	}
	log.Printf("admin created: %s (%s)",user.Email,user.ID)
}