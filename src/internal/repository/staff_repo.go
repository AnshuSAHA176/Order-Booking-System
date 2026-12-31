package repository

import (
	"context"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/model"
	"github.com/jackc/pgx/v5/pgxpool"
)

type StaffRepository struct {
	pool *pgxpool.Pool
}

func NewStaffRepository(pool *pgxpool.Pool) *StaffRepository {
	return &StaffRepository{pool: pool}
}

func (r *StaffRepository) Create(ctx context.Context, name, email, passwordHash, role string) (model.StuffUser, error) {
	var user model.StuffUser
	query := `

	INSERT INTO staff_user (name,email,password_hash,role)
	VALUES ($1, $2, $3, $4)
	RETURNING id,name,email,role,is_active,create_at,updated_at
	
	`
	err := r.pool.QueryRow(ctx, query, name, email, passwordHash, role).Scan(
		&user.ID,
		&user.Name,
		&user.Email,
		&user.Role,
		&user.IsActive,
		&user.CreatedAt,
		&user.UpdatedAt,
	)
	return user, err

}

func (r *StaffRepository) FindEmail(ctx context.Context, email string) (model.StuffUser, error) {

	var user model.StuffUser
	query := `
	SELECT id, name, email, password_hash, role, is_active, create_at, updated_at
	FROM staff_user
	WHERE email = $1
`
	err := r.pool.QueryRow(ctx, query, email).Scan(
		&user.ID,
		&user.Name,
		&user.Email,
		&user.PasswordHash,
		&user.Role,
		&user.IsActive,
		&user.CreatedAt,
		&user.UpdatedAt,
	)

	return user, err

}
