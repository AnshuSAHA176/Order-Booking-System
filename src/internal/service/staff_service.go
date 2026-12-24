package service

import (
	"context"
	"errors"
	"log"
	"strings"
	"time"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/model"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/repository"
	"github.com/golang-jwt/jwt"

	"golang.org/x/crypto/bcrypt"
)

type StaffService struct {
	repo       *repository.StaffRepository
	jwtSecrate []byte
}

func NewStaffService(repo *repository.StaffRepository, jwtSecrate string) *StaffService {
	return &StaffService{
		repo:       repo,
		jwtSecrate: []byte(jwtSecrate),
	}
}

func (s *StaffService) Create(ctx context.Context, name, email, password, role string) (model.StuffUser, error) {
	email = strings.ToLower(strings.TrimSpace(email))
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return model.StuffUser{}, err

	}

	return s.repo.Create(ctx, name, email, string(hash), role)

}

func (s *StaffService) Login(ctx context.Context, email, password string) (string, model.StuffUser, error) {
	email = strings.ToLower(strings.TrimSpace(email))
	user, err := s.repo.FindEmail(ctx, email)
	if err != nil {
		log.Println("LOGIN FAIL (find):", err)
		return "", model.StuffUser{}, errors.New("invalid credentials")
	}
	if !user.IsActive {
		log.Println("LOGIN FAIL (inactive):", user.Email)
		return "", model.StuffUser{}, errors.New("invalid credentials")
	}
	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(password)); err != nil {
		log.Println("LOGIN FAIL (bcrypt):", err)
		return "", model.StuffUser{}, errors.New("invalid credentials")
	}

	claims := jwt.MapClaims{
		"sub":  user.ID,
		"role": user.Role,
		"exp":  time.Now().Add(24 * time.Hour).Unix(),
	}
	token, err := jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString(s.jwtSecrate)
	if err != nil {
		return "", model.StuffUser{}, err
	}
	return token, user, nil
}
