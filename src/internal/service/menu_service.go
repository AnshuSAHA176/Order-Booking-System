package service

import (
	"context"
	"errors"
	"strings"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/dto"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/model"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/repository"
)

type MenuService struct {
	repo *repository.MenuRepository
}

func NewMenuService(repo *repository.MenuRepository) *MenuService {
	return &MenuService{repo: repo}
}

func (s MenuService) Create(ctx context.Context, req dto.CreateMenuItemRequest) (model.MenuItem, error) {
	name := strings.TrimSpace(req.Name)
	category := strings.TrimSpace(req.Category)

	if name == "" || category == "" {
		return model.MenuItem{}, errors.New("name and category are required")

	}
	if req.Price < 0 {
		return model.MenuItem{}, errors.New("price must be >= 0")
	}
	return s.repo.Crate(
		ctx,
		name,
		strings.TrimSpace(req.Description),
		category,
		strings.TrimSpace(req.ImageUrl),
		strings.ToLower(strings.TrimSpace(req.VegNonVeg)),
		req.Price,
	)
}

func (s *MenuService) List(ctx context.Context) ([]*model.MenuItem,error){
	return  s.repo.List(ctx)
}

func (s *MenuService) FundByID(ctx context.Context, id string) (model.MenuItem,error){
	return  s.repo.FindByID(ctx,id)
}


func (s *MenuService) Update (ctx context.Context, id string,req dto.UpdateMenuItemRequest) (*model.MenuItem,error){
	if req.Name != nil{
		trimmed:= strings.TrimSpace(*req.Name)
		req.Name = &trimmed
	}
	if req.Category != nil{
		trimmed:= strings.TrimSpace(*req.Category)
		req.Category = &trimmed
	}
	return  s.repo.Update(ctx,strings.TrimSpace(id),req)


}