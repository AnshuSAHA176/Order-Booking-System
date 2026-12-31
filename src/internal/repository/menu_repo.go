package repository

import (
	"context"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/dto"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/model"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type MenuRepository struct {
	pool *pgxpool.Pool
}

func NewMenuRepository(pool *pgxpool.Pool) *MenuRepository {
	return &MenuRepository{pool: pool}
}

func (r *MenuRepository) Crate(ctx context.Context, name, description, category, imageUrl, vegNonVeg string, price float64) (model.MenuItem, error) {
	var menu model.MenuItem

	query := `
    INSERT INTO menu (
        name, description, category, price, image_url, veg_nonveg
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
`
	err := r.pool.QueryRow(ctx, query, name, description, category, price, imageUrl, vegNonVeg).Scan(
		&menu.ID,
		&menu.Name,
		&menu.Description,
		&menu.Category,
		&menu.Price,
		&menu.ImageURL,
		&menu.IsAvailable,
		&menu.VegNonVeg,
		&menu.CreatedAt,
		&menu.UpdatedAt,
	)
	return menu, err
}

func (r *MenuRepository) List(ctx context.Context) ([]*model.MenuItem, error) {
	query := `

	SELECT *
	FROM menu
	ORDER BY category ASC,name ASC
	
	`

	rows, err := r.pool.Query(ctx, query)

	if err != nil {
		return nil, err

	}

	menus, err := pgx.CollectRows(rows, pgx.RowToAddrOfStructByName[model.MenuItem])
	if err != nil {
		return nil, err
	}

	return menus, nil

}

func (r *MenuRepository) FindByID(ctx context.Context, id string) (model.MenuItem, error) {
	var menu model.MenuItem
	query := `
	
	SELECT *
	FROM menu 
	WHERE id = $1
	
	`
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&menu.ID,
		&menu.Name,
		&menu.Description,
		&menu.Category,
		&menu.Price,
		&menu.ImageURL,
		&menu.IsAvailable,
		&menu.VegNonVeg,
		&menu.CreatedAt,
		&menu.UpdatedAt,
	)
	return menu, err
}

func (r *MenuRepository) Update(ctx context.Context, id string, req dto.UpdateMenuItemRequest) (*model.MenuItem, error) {
	query := `

	UPDATE menu
	SET

		name 		= COALESCE($1,name),
		description = COALESCE ($2,description),
		category   = COALESCE ($3,category),
		price		= COALESCE ($4,price),
		image_url	= COALESCE($5,image_url),
		is_available = COALESCE($6,is_available),
		veg_nonveg = COALESCE($7,veg_nonveg),
		updated_at = NOW()
		WHERE id = $8
		RETURNING id, name, description, category, price, image_url, is_available, veg_nonveg, created_at, updated_at

	`
	rows, err := r.pool.Query(
		ctx,
		query,
		req.Name,
		req.Description,
		req.Category,
		req.Price,
		req.ImageURL,
		req.IsAvailable,
		req.VegNonVeg,
		id,
	)
	if err != nil {
		return nil, err
	}
	return pgx.CollectOneRow(rows, pgx.RowToAddrOfStructByName[model.MenuItem])
}
