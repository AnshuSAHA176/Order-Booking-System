package database

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

func NewPool(ctx context.Context, database_url string) (*pgxpool.Pool, error) {
	pool, err := pgxpool.New(ctx, database_url)
	if err != nil {
		return nil, err
	}
	pingCtx,cancle := context.WithTimeout(ctx,5*time.Second)
	defer cancle()
	if err := pool.Ping(pingCtx); err!=nil{
		pool.Close()
		return nil ,err
	}
	return  pool,nil
}
