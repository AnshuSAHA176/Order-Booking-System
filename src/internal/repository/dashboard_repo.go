package repository

import (
	"context"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/dto"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type DashboardRepository struct {
	pool *pgxpool.Pool
}

func NewDashboardRepository(pool *pgxpool.Pool) *DashboardRepository {
	return &DashboardRepository{pool: pool}
}

func (r *DashboardRepository) GetSummary(ctx context.Context) (*dto.DashboardSummary, error) {

	query := `
	
	SELECT
			COUNT(*) FILTER (
			WHERE created_at >= CURRENT_DATE
			)::int AS today_orders,
			COALESCE (SUM(total_amount)FILTER(
				WHERE created_at >= CURRENT_DATE AND status <> 'cancelled'
			),0)::float8 AS today_revenue,
			COUNT(*) FILTER (
					WHERE status = 'pending'
			)::int AS pending_orders,
			COUNT(*) FILTER(
					WHERE status IN ('pending','preparing','ready')
			)::int AS active_orders,
			(SELECT COUNT(*)::int FROM tables WHERE is_active = true ) As active_tables
			FROM orders
		`
	rows, err := r.pool.Query(ctx, query)
	if err != nil {
		return nil, err
	}
	return pgx.CollectOneRow(rows, pgx.RowToAddrOfStructByName[dto.DashboardSummary])

}

func (r *DashboardRepository) GetTopItems(ctx context.Context, priod string, limit int) ([]dto.TopMenuItem, error) {

	query := `
	
	SELECT 
			oi.menu_item_id,
			m.name,
			m.veg_nonveg,
			SUM(oi.quantity)::int AS total_qty,
			COALESCE(SUM(oi.quantity * oi.unit_price ), 0 )::float8 AS revenue
	FROM order_items oi
	JOIN orders o ON o.id = oi.order_id
	JOIN menu m ON m.id = oi.menu_item_id
	WHERE o.status <> 'cancelled'
		AND o.created_at >= CASE $1
				WHEN 'week' THEN NOW() - INTERVAL '7 days'
				WHEN 'mounth' THEN NOW() - INTERVAL '30 days'
				ELSE CURRENT_DATE
		END
	GROUP BY oi.menu_item_id, m.name, m.veg_nonveg
	ORDER BY total_qty DESC, revenue DESC
	LIMIT $2
	`

	rows, err := r.pool.Query(ctx, query, priod, limit)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByName[dto.TopMenuItem])

}
