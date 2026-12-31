package redis

import (
	"context"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"
)

func NewClint(redisURl string) (*redis.Client, error){
	opts,err := redis.ParseURL(redisURl)
	if err != nil{
		return  nil,fmt.Errorf("invalid REDIS_URL: %w",err)
	}
	opts.PoolSize = 15
	opts.MinIdleConns = 2

	opts.DialTimeout = 5 * time.Second
	opts.ReadTimeout = 3*time.Second
	opts.WriteTimeout = 3*time.Second
	opts.PoolTimeout = 4*time.Second


	opts.ConnMaxIdleTime = 5*time.Minute
	opts.ConnMaxLifetime = 30*time.Minute

	client:= redis.NewClient(opts)

	ctx,cancle:= context.WithTimeout(context.Background(),5*time.Second)
	defer cancle()

	if err:= client.Ping(ctx).Err(); err != nil{
		return  nil,fmt.Errorf("redis ping failed: %w",err)
	}
	return  client,nil
}
