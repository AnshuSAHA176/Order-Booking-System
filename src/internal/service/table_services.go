package service

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"strings"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/dto"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/model"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/repository"
)

type TableService struct {
	repo       *repository.TableReposatory
	
}

func NewTableService(repo *repository.TableReposatory) *TableService {
	return &TableService{repo: repo}
}

func (s *TableService) Create(ctx context.Context, tableNumber string, capacity int) (model.DiningTable,error){
	tableNumber = strings.TrimSpace(tableNumber)
	if tableNumber == ""{
		return  model.DiningTable{},errors.New("table_number is required")
		
	}
	if capacity<1{
		return  model.DiningTable{},errors.New("capacity must be at least 1")
	}
	qr_token,err:=generateQRToken()
	if err != nil{
		return  model.DiningTable{},err
	}
	return  s.repo.Create(ctx,tableNumber,qr_token,capacity)
}


func (s *TableService) List(ctx context.Context)([]model.DiningTable,error){
	return  s.repo.List(ctx)
}




func (s *TableService) Update (ctx context.Context,tableID string,req dto.UpdateTableRequest) (*model.DiningTable,error){
	if req.TableNumber != nil{
		trimmed:= strings.TrimSpace(*req.TableNumber)
		req.TableNumber = &trimmed
	}
	return s.repo.Update(ctx,tableID,req)
}




func generateQRToken() (string, error) {
	b := make([]byte, 16)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}

