package repository

import (
	"context"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/dto"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/model"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type TableReposatory struct {
	pool *pgxpool.Pool
}

func NewTableRepository(pool *pgxpool.Pool) *TableReposatory {
	return &TableReposatory{pool: pool}
}

func (r *TableReposatory) Create(ctx context.Context, tableName, qrtoken string, capacity int) (model.DiningTable, error) {
	var table model.DiningTable

	query := `
	INSERT INTO tables (table_number,qr_token,capacity)
	VALUES ($1,$2,$3)
	RETURNING id,table_number,qr_token,capacity,is_active,created_at,updated_at
	`

	err := r.pool.QueryRow(ctx, query, tableName, qrtoken, capacity).Scan(
		&table.ID,
		&table.TableNumber,
		&table.QrToken,
		&table.Capacity,
		&table.IsActive,
		&table.CreatedAt,
		&table.UpdatedAt,
	)
	return table, err

}

func (r *TableReposatory) List(ctx context.Context) ([]model.DiningTable, error) {
	query := `
	
	SELECT * 
	FROM tables
	ORDER BY table_number ASC
	
	`
	rows, err := r.pool.Query(ctx, query)

	if err != nil {
		return nil, err
	}

	tables, err := pgx.CollectRows(rows, pgx.RowToStructByName[model.DiningTable])
	if err != nil {
		return nil, err
	}
	return tables, nil

}

func (r *TableReposatory) FindByQrToken(ctx context.Context, qrToken string) (model.DiningTable, error) {
	var table model.DiningTable
	query := `

	SELECT *
	FROM tables
	WHERE qr_token = $1

	`
	err := r.pool.QueryRow(ctx, query, qrToken).Scan(
		&table.ID,
		&table.TableNumber,
		&table.QrToken,
		&table.Capacity,
		&table.IsActive,
		&table.CreatedAt,
		&table.UpdatedAt,
	)
	return table, err
}

func (r *TableReposatory) Update(ctx context.Context, tableID string, req dto.UpdateTableRequest) (*model.DiningTable, error) {
	query := `
	
	UPDATE tables
	SET 

		table_number = COALESCE($1,table_number),
		capacity = COALESCE($2,capacity),
		is_active = COALESCE($3,is_active),
		updated_at = NOW()

		WHERE id = $4
		RETURNING *

	
	`

	rows, err := r.pool.Query(ctx, query, req.TableNumber, req.Capacity, req.IsActive,tableID)
	if err != nil {
		return nil, err
	}
	return pgx.CollectOneRow(rows, pgx.RowToAddrOfStructByName[model.DiningTable])
}
