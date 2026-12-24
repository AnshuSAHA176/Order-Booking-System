package repository

import (
	"context"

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

func (r *MenuRepository) FindByID(ctx context.Context,id string) (model.MenuItem,error){
	var menu model.MenuItem
	query:=`
	
	SELECT *
	FROM menu 
	WHERE id = $1
	
	`
	err:= r.pool.QueryRow(ctx,query,id).Scan(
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
	return  menu,err
}
