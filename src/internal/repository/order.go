package repository

import (
	"context"
	"encoding/json"
	"errors"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/model"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type OrderRepository struct {
	pool *pgxpool.Pool
}

func NewOrderRepository(pool *pgxpool.Pool) *OrderRepository {
	return &OrderRepository{pool: pool}
}

func (r *OrderRepository) Create(
	ctx context.Context,
	tableID string,
	total_amount float64,
	lat, lng float64,
	name string,
	items []model.OrderItem,
) (model.Order, error) {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return model.Order{}, err
	}
	defer tx.Rollback(ctx)

	var order model.Order

	// 1. In Create:
	orderQurey := `
	INSERT INTO orders (table_id, total_amount, customer_lat, customer_lng, name)
	VALUES ($1, $2, $3, $4, $5)
	RETURNING id, table_id, status, name, total_amount, customer_lat, customer_lng, created_at, updated_at
`

	err = tx.QueryRow(ctx, orderQurey, tableID, total_amount, lat, lng, name).Scan(
		&order.ID,
		&order.TableID,
		&order.Status,
		&order.Name,
		&order.TotalAmount,
		&order.CustomerLat,
		&order.CustomerLng,
		&order.CreatedAt,
		&order.UpdatedAt,
	)
	if err != nil {
		return model.Order{}, err
	}
	n := len(items)
	menuItemIDs := make([]string, n)
	quantities := make([]int32, n)
	unitPrices := make([]float64, n)

	for i, item := range items {
		menuItemIDs[i] = item.MenuItemID
		quantities[i] = int32(item.Quantity)
		unitPrices[i] = item.UnitPrice
	}

	itemQuery := `

	INSERT INTO order_items (order_id,menu_item_id,quantity,unit_price)
	SELECT $1,menu_item_id,quantity,unit_price
	FROM unnest ($2::uuid[],$3::int[],$4::numeric[])
			AS t(menu_item_id,quantity,unit_price)
	RETURNING id, order_id, menu_item_id, quantity, unit_price

	
	`

	rows, err := tx.Query(ctx, itemQuery, order.ID, menuItemIDs, quantities, unitPrices)
	if err != nil {
		return model.Order{}, err
	}
	order.Items, err = pgx.CollectRows(rows, pgx.RowToStructByName[model.OrderItem])
	if err != nil {
		return model.Order{}, err
	}

	if err := tx.Commit(ctx); err != nil {
		return model.Order{}, err
	}
	return order, nil
}

func (r *OrderRepository) List(ctx context.Context, status, date string) ([]model.OrderDetail, error) {
	query := `
    SELECT
        	o.id,
			o.table_id,
			t.table_number,
			o.status,
			o.total_amount,
			o.created_at,
			o.updated_at,
			o.name,
        COALESCE(
            json_agg(
                json_build_object(
                    'id', oi.id,
                    'menu_item_id', oi.menu_item_id,
                    'name', m.name,
                    'veg_nonveg', m.veg_nonveg,
                    'quantity', oi.quantity,
                    'unit_price', oi.unit_price,
                    'line_total', ROUND(oi.unit_price * oi.quantity, 2)
                ) ORDER BY oi.id
            ) FILTER (WHERE oi.id IS NOT NULL),
            '[]'::json
        ) AS items
    FROM orders o
    JOIN tables t ON t.id = o.table_id
    LEFT JOIN order_items oi ON oi.order_id = o.id
    LEFT JOIN menu m ON m.id = oi.menu_item_id
    WHERE ($1 = '' OR o.status = $1)
      AND (
          $2 = '' OR (
              o.created_at >= (NULLIF($2,'')::date)::timestamp AT TIME ZONE 'Asia/Kolkata'
              AND o.created_at < (NULLIF($2,'')::date + INTERVAL '1 day')::timestamp AT TIME ZONE 'Asia/Kolkata'
          )
      )
    GROUP BY o.id, t.table_number
    ORDER BY o.created_at DESC
`
	rows, err := r.pool.Query(ctx, query, status, date)
	if err != nil {
		return nil, err
	}
	orders, err := pgx.CollectRows(rows, pgx.RowToStructByName[model.OrderDetail])
	if err != nil {
		return nil, err
	}
	if orders == nil {
		return []model.OrderDetail{}, nil
	}
	return orders, nil
}

func (r *OrderRepository) UpdatedStatus(ctx context.Context, orderID, status string) (model.Order, error) {

	// 2. In UpdatedStatus:
	query := `
	UPDATE orders
	SET status = $1, updated_at = NOW()
	WHERE id = $2
	RETURNING id, table_id, status, total_amount, name, customer_lat, customer_lng, created_at, updated_at
`
	var order model.Order

	err := r.pool.QueryRow(ctx, query, status, orderID).Scan(

		&order.ID,
		&order.TableID,
		&order.Status,
		&order.TotalAmount,
		&order.Name,
		&order.CustomerLat,
		&order.CustomerLng,
		&order.CreatedAt,
		&order.UpdatedAt,
	)
	return order, err

}
func (r *OrderRepository) UpdatedStatusIfCurrent(
	ctx context.Context,
	orderID,
	currentStatus,
	NewStatus string,
) (*model.Order, error) {

	// 3. In UpdatedStatusIfCurrent:
	query := `
	UPDATE orders
	SET status = $1, updated_at = NOW()
	WHERE id = $2 AND status = $3
	RETURNING id, table_id, status, name, total_amount, customer_lat, customer_lng, created_at, updated_at
`
	var order model.Order

	err := r.pool.QueryRow(ctx, query, NewStatus, orderID, currentStatus).Scan(

		&order.ID,
		&order.TableID,
		&order.Status,
		&order.Name,
		&order.TotalAmount,
		&order.CustomerLat,
		&order.CustomerLng,
		&order.CreatedAt,
		&order.UpdatedAt,
	)
	return &order, err

}

func (r *OrderRepository) FindByID(ctx context.Context, orderID string) (model.OrderDetail, error) {
	query := `
		SELECT
			o.id,
			o.table_id,
			t.table_number,
			o.status,
			o.name,
			o.total_amount,
			o.created_at,
			o.updated_at,
			COALESCE(
				json_agg(
					json_build_object(
						'id', oi.id,
						'menu_item_id', oi.menu_item_id,
						'name', m.name,
						'veg_nonveg', m.veg_nonveg,
						'quantity', oi.quantity,
						'unit_price', oi.unit_price,
						'line_total', ROUND(oi.unit_price * oi.quantity, 2)
					) ORDER BY oi.id
				) FILTER (WHERE oi.id IS NOT NULL),
				'[]'::json
			) AS items
		FROM orders o
		JOIN tables t ON t.id = o.table_id
		LEFT JOIN order_items oi ON oi.order_id = o.id
		LEFT JOIN menu m ON m.id = oi.menu_item_id
		WHERE o.id = $1
		GROUP BY o.id, t.table_number
	`
	var order model.OrderDetail

	err := r.pool.QueryRow(ctx, query, orderID).Scan(
		&order.ID,
		&order.TableID,
		&order.TableNumber,
		&order.Status,
		&order.Name,
		&order.TotalAmount,
		&order.CreatedAt,
		&order.UpdatedAt,
		&order.Items,
	)
	return order, err
}

func (r *OrderRepository) Delete(ctx context.Context, id string) error {
	tag, err := r.pool.Exec(ctx, `DELETE FROM orders WHERE id = $1`, id)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return pgx.ErrNoRows
	}
	return nil
}

var (
	ErrOrderNotPending   = errors.New("order is not pending")
	ErrOrderItemNotFound = errors.New("order item not found")
	ErrMenuItemUnavail   = errors.New("menu item unavailable or not found")
)

func (r *OrderRepository) UpdateOrderItem(
	ctx context.Context,
	orderID string,
	newItemQuantity map[string]int,
	deleteItems []string,
) (model.Order, error) {

	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return model.Order{}, err
	}
	defer tx.Rollback(ctx)

	// 1. Lock the order and check its status.
	var status string

	err = tx.QueryRow(ctx, `
        SELECT status
        FROM orders
        WHERE id = $1
        FOR UPDATE
    `, orderID).Scan(&status)

	if err != nil {
		return model.Order{}, err
	}

	if status != "pending" {
		return model.Order{}, ErrOrderNotPending
	}

	// 2. Update item quantities.
	if len(newItemQuantity) > 0 {
		data, err := json.Marshal(newItemQuantity)
		if err != nil {
			return model.Order{}, err
		}

		tag, err := tx.Exec(ctx, `
            UPDATE order_items AS oi
            SET quantity = v.quantity::int
            FROM jsonb_each_text($1::jsonb) AS v(id, quantity)
            WHERE oi.id = v.id::uuid
              AND oi.order_id = $2
        `, data, orderID)

		if err != nil {
			return model.Order{}, err
		}

		if int(tag.RowsAffected()) != len(newItemQuantity) {
			return model.Order{}, ErrOrderItemNotFound
		}
	}

	// 3. Delete selected items.
	if len(deleteItems) > 0 {
		tag, err := tx.Exec(ctx, `
            DELETE FROM order_items
            WHERE order_id = $1
              AND id = ANY($2::uuid[])
        `, orderID, deleteItems)

		if err != nil {
			return model.Order{}, err
		}

		if int(tag.RowsAffected()) != len(deleteItems) {
			return model.Order{}, ErrOrderItemNotFound
		}
	}

	// 4. Recalculate the order total.
	var order model.Order

	err = tx.QueryRow(ctx, `
        UPDATE orders
        SET
            total_amount = (
                SELECT COALESCE(SUM(quantity * unit_price), 0)
                FROM order_items
                WHERE order_id = $1
            ),
            updated_at = NOW()
        WHERE id = $1
        RETURNING id, table_id, status,name, total_amount, customer_lat, customer_lng, created_at, updated_at
    `, orderID).Scan(
		&order.ID,
		&order.TableID,
		&order.Status,
		&order.Name,
		&order.TotalAmount,
		&order.CustomerLat,
		&order.CustomerLng,
		&order.CreatedAt,
		&order.UpdatedAt,
	)

	if err != nil {
		return model.Order{}, err
	}

	// 5. Commit transaction.
	if err := tx.Commit(ctx); err != nil {
		return model.Order{}, err
	}

	return order, nil
}
