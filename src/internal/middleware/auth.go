package middleware

import (
	"net/http"
	"slices"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt"
)

func AuthRequired(jwtSecrat string, allowedRole ...string) gin.HandlerFunc {
	secret := []byte(jwtSecrat)
	return func(ctx *gin.Context) {
		authheader := ctx.GetHeader("Authorization")
		tokenStr, ok := strings.CutPrefix(authheader, "Bearer ")
		if !ok || tokenStr == "" {
			ctx.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "missing token"})
			return

		}

		token, err := jwt.Parse(tokenStr, func(t *jwt.Token) (any, error) {
			return secret, nil
		})
		if err != nil || !token.Valid {
			ctx.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "invalid token"})
			return
		}

		claims, ok := token.Claims.(jwt.MapClaims)

		if !ok {
			ctx.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "invalid claims"})
			return
		}

		role, _ := claims["role"].(string)

		if len(allowedRole) > 0 && !slices.Contains(allowedRole, role) {
			ctx.AbortWithStatusJSON(http.StatusForbidden, gin.H{"error": "access denied"})
			return
		}
		ctx.Set("user_id", claims["sub"])
		ctx.Set("role", role)
		ctx.Next()

	}
}
