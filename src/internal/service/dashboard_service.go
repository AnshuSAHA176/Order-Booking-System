package service

import (
	"context"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/dto"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/repository"
)

type DashboardService struct {
	repo *repository.DashboardRepository
}

func NewDashboardService(repo *repository.DashboardRepository) *DashboardService {
	return &DashboardService{repo: repo}
}

func (s *DashboardService) GetSummary(ctx context.Context) (*dto.DashboardSummary, error) {
	return s.repo.GetSummary(ctx)
}
func (s *DashboardService) GetTopItems(ctx context.Context, period string, limit int) ([]dto.TopMenuItem, error) {
	switch period {
	case "today", "week", "month":
	default:
		period = "today"
	}
	if limit <= 0 || limit > 50 {
		limit = 5
	}
	return s.repo.GetTopItems(ctx, period, limit)
}
