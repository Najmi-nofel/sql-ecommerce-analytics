export const queryDataStore = {
  cte: [
    {
      id: 1,
      title: "Customer Lifetime Value Analysis",
      value: "Customer LTV",
      desc: "Calculates total revenue, average order value, and customer tier using a three-step CTE pipeline — aggregation → enrichment → segmentation.",
      skills: ["with", "join", "aggregate", "case"],
      sql: `-- 1. Final transactions only (completed, no return/cancel)
    WITH final_orders AS (
        SELECT
            transaction_id,
            order_id,
            customer_id,
            order_date,
            sku_id
        FROM order_detail
        WHERE is_net = 1        -- 1 = completed transaction, 0 = return/cancel
    ), -- 2. Total revenue per customer from final transactions
    customer_revenue AS ( 
        SELECT
            td.customer_id,
            SUM(td.total_paid)::numeric AS lifetime_value
        FROM transaction_detail td
        WHERE EXISTS (
            SELECT 1 FROM final_orders fo
            WHERE fo.transaction_id = td.transaction_id
        )
        GROUP BY td.customer_id
    ), -- 3. Order-level metrics per customer (order count, dates, unique products)
    order_metrics AS ( 
        SELECT
            customer_id,
            COUNT(DISTINCT order_id)   AS total_orders,
            MIN(order_date)            AS first_order_date,
            MAX(order_date)            AS last_order_date,
            COUNT(DISTINCT sku_id)     AS unique_products,
            COALESCE(EXTRACT(DAY FROM (MAX(order_date) - MIN(order_date)))::integer, 0) AS customer_lifespan_days
        FROM final_orders
        GROUP BY customer_id
    ), -- 4. Combine all, compute CLV and annual prediction
    customer_clv AS ( 
        SELECT
            om.customer_id,
            cd.customer_name AS full_name,
            cd.province,
            cd.registration_date,
            om.total_orders,
            COALESCE(cr.lifetime_value, 0)                AS lifetime_value,
            ROUND(CAST(COALESCE(cr.lifetime_value, 0) / NULLIF(om.total_orders, 0) AS NUMERIC), 2) AS avg_order_value,
            om.unique_products,
            om.first_order_date,
            om.last_order_date,
            om.customer_lifespan_days,
            -- Predict next-year value: (orders per day) * 365 * avg_order_value
            ROUND(
                CAST(
                    (om.total_orders::NUMERIC / GREATEST(om.customer_lifespan_days,30))
                    * 365
                    * (COALESCE(cr.lifetime_value, 0) / NULLIF(om.total_orders, 0))
                AS NUMERIC), 2
            ) AS predicted_annual_value
        FROM order_metrics AS om
        LEFT JOIN customer_revenue cr USING (customer_id)
        LEFT JOIN customer_detail cd USING (customer_id)
    ), -- 5. Classify customers into value tiers based on lifetime_value
    customer_tiers AS ( 
        SELECT *,
            CASE
                WHEN lifetime_value >= 10000000 THEN 'Platinum'   
                WHEN lifetime_value >= 5000000  THEN 'Gold'
                WHEN lifetime_value >= 1000000  THEN 'Silver'
                ELSE 'Bronze'
            END AS value_tier,
            PERCENT_RANK() OVER (ORDER BY lifetime_value) AS revenue_percentile
        FROM customer_clv
        WHERE lifetime_value > 0   -- only customers with completed transactions
    ) -- 6. Output top 20 customers by lifetime value 
    SELECT  
        full_name,
        province,
        value_tier,
        total_orders,
        'Rp ' || REPLACE(TO_CHAR(lifetime_value, 'FM999,999,999,999'), ',', '.') 					AS lifetime_value,
        'Rp ' || REPLACE(TO_CHAR(avg_order_value, 'FM999,999,999,999'), ',', '.') 					AS avg_order_value,
        customer_lifespan_days,
        'Rp ' || REPLACE(TO_CHAR(COALESCE(predicted_annual_value,0), 'FM999,999,999,999'), ',', '.') AS predicted_annual_value,
        ROUND(revenue_percentile::numeric * 100, 1) AS percentile_rank,
        lifetime_value AS lifetime_value_1
    FROM customer_tiers
    ORDER BY lifetime_value_1 DESC
    LIMIT 5;`,
      tables: [
        {
          full_name: "Maria Napitupulu",
          province: "DKI Jakarta",
          value_tier: "Platinum",
          total_orders: 7,
          lifetime_value: "Rp 499.112.643",
          avg_order_value: "Rp 71.301.806",
          customer_lifespan_days: 1619,
          predicted_annual_value: "Rp 112.523.851",
          percentile_rank: 100.0,
        },
        {
          full_name: "Salman Yuniar",
          province: "DKI Jakarta",
          value_tier: "Platinum",
          total_orders: 4,
          lifetime_value: "Rp 493.555.439",
          avg_order_value: "Rp 123.388.860",
          customer_lifespan_days: 1555,
          predicted_annual_value: "Rp 115.850.634",
          percentile_rank: 100.0,
        },
        {
          full_name: "Cut Ilsa Firgantoro",
          province: "Kalimantan Timur",
          value_tier: "Platinum",
          total_orders: 6,
          lifetime_value: "Rp 472.429.761",
          avg_order_value: "Rp 78.738.293",
          customer_lifespan_days: 22,
          predicted_annual_value: "Rp 5.747.895.423",
          percentile_rank: 100.0,
        },
        {
          full_name: "Estiono Hidayat",
          province: "DKI Jakarta",
          value_tier: "Platinum",
          total_orders: 3,
          lifetime_value: "Rp 455.131.079",
          avg_order_value: "Rp 151.710.360",
          customer_lifespan_days: 6,
          predicted_annual_value: "Rp 5.537.428.131",
          percentile_rank: 99.9,
        },
        {
          full_name: " Diah Nashiruddin",
          province: "Jawa Timur",
          value_tier: "Platinum",
          total_orders: 1,
          lifetime_value: "Rp 439.110.900",
          avg_order_value: "Rp 439.110.900",
          customer_lifespan_days: 0,
          predicted_annual_value: "Rp 5.342.515.948",
          percentile_rank: 99.9,
        },
      ],
    },
    {
      id: 2,
      title: "Recursive Category Tree Traversal",
      value: "Recursive Category Tree",
      desc: "Uses a recursive CTE to walk a self-referencing category hierarchy, building full breadcrumb paths and computing per-node revenue roll-ups.",
      skills: ["recursive", "with", "join"],
      sql: `-- 1. Create flat node levels from product_detail (category → brand → product)
    WITH RECURSIVE level0 AS (
        SELECT DISTINCT
            category AS name,
            'category' AS level,
            category AS category_key,
            NULL::VARCHAR AS brand_key
        FROM product_detail
    ),
    level1 AS (
        SELECT DISTINCT
            brand AS name,
            'brand' AS level,
            category AS category_key,
            brand AS brand_key
        FROM product_detail
    ),
    level2 AS (
        SELECT DISTINCT
            product AS name,
            'product' AS level,
            category AS category_key,
            brand AS brand_key
        FROM product_detail
    ),-- 2. Assign unique node IDs (offsets to avoid collisions)
    all_nodes AS (
        SELECT *, ROW_NUMBER() OVER () AS node_id FROM level0
        UNION ALL
        SELECT *, ROW_NUMBER() OVER () + 100000 AS node_id FROM level1
        UNION ALL
        SELECT *, ROW_NUMBER() OVER () + 200000 AS node_id FROM level2
    ),-- 3. Determine parent_id for each node by joining to appropriate parent level
    nodes_with_parent AS (
        SELECT
            n.node_id,
            n.name,
            n.level,
            n.category_key,
            n.brand_key,
            CASE 
                WHEN n.level = 'category' THEN NULL
                WHEN n.level = 'brand' THEN (
                    SELECT node_id FROM all_nodes p
                    WHERE p.level = 'category' AND p.category_key = n.category_key
                )
                WHEN n.level = 'product' THEN (
                    SELECT node_id FROM all_nodes p
                    WHERE p.level = 'brand' 
                      AND p.category_key = n.category_key 
                      AND p.brand_key = n.brand_key
                )
            END AS parent_id
        FROM all_nodes n
    ),-- 4. Recursive category tree with breadcrumb paths
    category_tree AS (
        SELECT
            node_id,
            name,
            parent_id,
            name AS full_path,
            0 AS depth,
            ARRAY[node_id] AS path_ids
        FROM nodes_with_parent
        WHERE parent_id IS NULL
        UNION ALL
        SELECT
            c.node_id,
            c.name,
            c.parent_id,
            ct.full_path || ' > ' || c.name,
            ct.depth + 1,
            ct.path_ids || c.node_id
        FROM nodes_with_parent c
        JOIN category_tree ct ON c.parent_id = ct.node_id
    ),-- 5. Revenue at product level from completed orders
    product_revenue AS (
        SELECT
            p.category,
            p.brand,
            p.product,
            SUM(od.after_discount) AS product_revenue
        FROM product_detail p
        JOIN order_detail od ON od.sku_id = p.sku_id
        WHERE od.is_net = 1
        GROUP BY p.category, p.brand, p.product
    ),-- 6. Map revenue to product nodes (only product level has direct revenue)
    node_revenue AS (
        SELECT
            n.node_id,
            COALESCE(pr.product_revenue, 0) AS direct_revenue
        FROM nodes_with_parent n
        LEFT JOIN product_revenue pr
            ON n.level = 'product'
            AND n.name = pr.product
            AND n.category_key = pr.category
            AND n.brand_key = pr.brand
    ),-- 7. Calculate cumulative revenue (descendants including self) in a separate CTE
    cumulative_cte AS (
        SELECT
            ct.node_id,
            ct.depth,
            ct.name,
            ct.full_path,
            ct.path_ids,
            COALESCE(nr.direct_revenue, 0) AS direct_revenue,
            (
                SELECT SUM(COALESCE(nr2.direct_revenue, 0))
                FROM category_tree ct2
                LEFT JOIN node_revenue nr2 ON ct2.node_id = nr2.node_id
                WHERE ct2.path_ids @> ARRAY[ct.node_id]
            ) AS cumulative_revenue_descendants
        FROM category_tree ct
        LEFT JOIN node_revenue nr ON ct.node_id = nr.node_id
    )-- 8. Final output
    SELECT
        depth AS level,
        REPEAT('    ', depth) || name AS category_name,
        full_path,
        'Rp ' || REPLACE(TO_CHAR(COALESCE(direct_revenue,0), 'FM999,999,999'), ',', '.') AS direct_revenue,
        'Rp ' || REPLACE(TO_CHAR(COALESCE(cumulative_revenue_descendants,0), 'FM999,999,999,999'), ',', '.') AS cumulative_revenue_descendants
    FROM cumulative_cte
    ORDER BY path_ids
    LIMIT 5;`,
      tables: [
        {
          level: 0,
          category_name: "Electronics",
          full_path: "Electronics",
          direct_revenue: "Rp 0",
          cumulative_revenue_descendants: "Rp 25.148.656.312",
        },
        {
          level: 1,
          category_name: "    Dell",
          full_path: "Electronics > Dell",
          direct_revenue: "Rp 0",
          cumulative_revenue_descendants: "Rp 3.627.498.621",
        },
        {
          level: 2,
          category_name: "        Laptop",
          full_path: "Electronics > Dell > Laptop",
          direct_revenue: "Rp 474.146.559",
          cumulative_revenue_descendants: "Rp 474.146.559",
        },
        {
          level: 2,
          category_name: "        Tablet",
          full_path: "Electronics > Dell > Tablet",
          direct_revenue: "Rp 721.672.806",
          cumulative_revenue_descendants: "Rp 721.672.806",
        },
        {
          level: 2,
          category_name: "        Camera",
          full_path: "Electronics > Dell > Camera",
          direct_revenue: "Rp 427.969.821",
          cumulative_revenue_descendants: "Rp 427.969.821",
        },
      ],
    },
  ],
  windowFunction: [
    {
      id: 1,
      title: "Product Sales Ranking by Category",
      value: "Sales Ranking",
      desc: "Ranks products within each category by revenue, also computing each product's contribution of its category's total and its quartile band.",
      skills: [
        "row_number ( )",
        "ntile ( )",
        "percent_rank ( )",
        "sum over",
        "current row",
        "unbounded preceding",
      ],
      sql: `-- contribution of every category by rank in sales
WITH product_revenue AS (
    SELECT
        p.category,
        p.product,
        SUM(od.after_discount) AS product_revenue
    FROM product_detail p
    JOIN order_detail od ON p.sku_id = od.sku_id
    WHERE od.is_net = 1                -- only customers with completed transactions
    GROUP BY p.category, p.product
), ranked AS (
SELECT
    category,
    product,
    product_revenue,
    -- Rank
    ROW_NUMBER() OVER w AS rank,
    -- Distribution
    NTILE(4) OVER w AS quartile,
    ROUND((1 - PERCENT_RANK() OVER w::numeric) * 100, 1) AS pct_rank,
    -- Contribution (persentage)
    ROUND(
        100.0 * product_revenue / SUM(product_revenue) OVER (PARTITION BY category),
        2
    ) AS category_contribution,
    -- Running total cumulative 
    SUM(product_revenue) OVER (
        PARTITION BY category 
        ORDER BY product_revenue DESC
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS running_total
FROM product_revenue
WINDOW w AS (PARTITION BY category ORDER BY product_revenue DESC)
) SELECT 
	category,
    product,
    'Rp ' || REPLACE(TO_CHAR(product_revenue, 'FM999,999,999,999'), ',', '.') AS revenue_formatted,
    rank,
    pct_rank || '%' AS percentile_rank,
    quartile,
    category_contribution || '%' AS category_contribution,
    'Rp ' || REPLACE(TO_CHAR(running_total, 'FM999,999,999,999'), ',', '.') AS running_total_formatted
FROM ranked
ORDER BY category, rank
LIMIT 5;`,
      tables: [
        {
          category: "Books & Stationery",
          product: "Highlighter",
          revenue: "Rp 277.521.488",
          rank: 1,
          percentile_rank: "100.0%",
          quartile: 1,
          category_contribution: "15.46%",
          running_total: "Rp 277.521.488",
        },
        {
          category: "Books & Stationery",
          product: "Marker",
          revenue: "Rp 227.322.403",
          rank: 2,
          percentile_rank: "94.7%",
          quartile: 1,
          category_contribution: "12.66%",
          running_total: "Rp 504.843.891",
        },
        {
          category: "Books & Stationery",
          product: "Pen",
          revenue: "Rp 192.719.907",
          rank: 3,
          percentile_rank: "89.5%",
          quartile: 1,
          category_contribution: "10.74%",
          running_total: "Rp 697.563.798",
        },
        {
          category: "Books & Stationery",
          product: "Notebook",
          revenue: "Rp 170.116.834",
          rank: 4,
          percentile_rank: "84.2%",
          quartile: 1,
          category_contribution: "9.48%",
          running_total: "Rp 867.680.632",
        },
        {
          category: "Books & Stationery",
          product: "Cookbook",
          revenue: "Rp 164.561.475",
          rank: 5,
          percentile_rank: "78.9%",
          quartile: 1,
          category_contribution: "9.17%",
          running_total: "Rp 1.032.242.107",
        },
      ],
    },
    {
      id: 2,
      title: "Month-over-Month Revenue Growth",
      value: "MoM Growth",
      desc: "Uses LAG() to compare each month's revenue to the prior month, computing both absolute and percentage change — the foundation of MoM reporting.",
      skills: ["lag ( )", "first_value ( )", "coalesce", "nullif ( )"],
      sql: `-- MoM sales
-- From Jan 2020 to Dec 2024
-- Monthly revenue analysis with MoM, YoY, gap from peak, and look-ahead
WITH monthly AS (
    SELECT
        DATE_TRUNC('month', order_date) AS month,
        SUM(after_discount)             AS revenue_num
    FROM order_detail
    WHERE is_net = 1                    -- only completed orders (no return/cancel)
    GROUP BY 1
)
SELECT
    TO_CHAR(month, 'Mon YYYY')                                    AS period,
    'Rp ' || REPLACE(TO_CHAR(revenue_num, 'FM999,999,999,999'), ',', '.') AS revenue,
    -- Previous month's revenue
    'Rp ' || REPLACE(COALESCE(TO_CHAR(LAG(revenue_num, 1) OVER (ORDER BY month), 'FM999,999,999,999'), '0'), ',', '.') 
        AS prev_month_revenue,
    -- Absolute change from previous month
    'Rp ' || REPLACE(
        TO_CHAR(COALESCE(revenue_num - LAG(revenue_num, 1) OVER (ORDER BY month), 0), 'FM999,999,999,999'),
        ',', '.'
    ) AS mom_gap,
    -- Percentage change (MoM)
    ROUND(
        100.0 * (revenue_num - LAG(revenue_num, 1) OVER (ORDER BY month))
        / NULLIF(LAG(revenue_num, 1) OVER (ORDER BY month), 0), 2
    ) || ' %' AS mom_growth,
    -- Same month last year (12 months lag)
    'Rp ' || REPLACE(COALESCE(TO_CHAR(LAG(revenue_num, 12) OVER (ORDER BY month), 'FM999,999,999,999'), '0'), ',', '.')
        AS same_month_prev_year,
    -- Year-over-Year growth (YoY)
    ROUND(
        100.0 * (revenue_num - LAG(revenue_num, 12) OVER (ORDER BY month))
        / NULLIF(LAG(revenue_num, 12) OVER (ORDER BY month), 0), 2
    ) || ' %' AS yoy_growth,
    -- Next month's revenue (look-ahead)
    'Rp ' || REPLACE(COALESCE(TO_CHAR(LEAD(revenue_num, 1) OVER (ORDER BY month), 'FM999,999,999,999'), '0'), ',', '.')
        AS next_month_revenue,
    -- Gap from all-time max revenue
    'Rp ' || REPLACE(
        TO_CHAR(COALESCE(FIRST_VALUE(revenue_num) OVER (ORDER BY revenue_num DESC) - revenue_num, 0), 'FM999,999,999,999'),
        ',', '.'
    ) AS gap_from_peak
FROM monthly
ORDER BY MONTH
LIMIT 5;`,
      tables: [
        {
          period: "Jan 2021",
          revenue: "Rp 1.229.860.245",
          prev_month_revenue: "Rp 1.912.766.919",
          mom_gap: "Rp -682.906.674",
          mom_growth: "-35.70 %",
          same_month_prev_year: "Rp 1.091.501.692",
          yoy_growth: "+12.68 %",
          next_month_revenue: "Rp 1.371.566.358",
          gap_from_peak: "Rp 1.775.417.885",
        },
        {
          period: "Feb 2021",
          revenue: "Rp 1.371.566.358",
          prev_month_revenue: "Rp 1.229.860.245",
          mom_gap: "Rp +141.706.113",
          mom_growth: "+11.52 %",
          same_month_prev_year: "Rp 1.595.034.823",
          yoy_growth: "-14.01 %",
          next_month_revenue: "Rp 1.428.643.977",
          gap_from_peak: "Rp 1.633.711.772",
        },
        {
          period: "Mar 2021",
          revenue: "Rp 1.428.643.977",
          prev_month_revenue: "Rp 1.371.566.358",
          mom_gap: "Rp +57.077.619",
          mom_growth: "+4.16 %",
          same_month_prev_year: "Rp 1.172.801.456",
          yoy_growth: "+21.81 %",
          next_month_revenue: "Rp 1.380.664.358",
          gap_from_peak: "Rp 1.576.634.153",
        },
        {
          period: "Apr 2021",
          revenue: "Rp 1.380.664.358",
          prev_month_revenue: "Rp 1.428.643.977",
          mom_gap: "Rp -47.979.619",
          mom_growth: "-3.36 %",
          same_month_prev_year: "Rp 1.922.443.741",
          yoy_growth: "-28.18 %",
          next_month_revenue: "Rp 1.582.876.498",
          gap_from_peak: "Rp 1.624.613.772",
        },
        {
          period: "May 2021",
          revenue: "Rp 1.582.876.498",
          prev_month_revenue: "Rp 1.380.664.358",
          mom_gap: "Rp +202.212.140",
          mom_growth: "+14.65 %",
          same_month_prev_year: "Rp 1.544.754.738",
          yoy_growth: "+2.47 %",
          next_month_revenue: "Rp 1.358.950.797",
          gap_from_peak: "Rp 1.422.401.632",
        },
      ],
    },
  ],
  join: [
    {
      id: 1,
      title: "Province-Level Payment Method Performance Analysis",
      value: "Method Performance",
      desc: "This analysis evaluates how different payment methods contribute to transaction revenue in each province. By focusing only on net transactions, the query highlights regional payment preferences, total monetary contribution, and customer purchasing activity through unique order counts.",
      skills: ["left join", "exist"],
      sql: `WITH province_payment AS (
	SELECT 
		cd.province,
		pd.payment_method,
		sum(td.total_paid::numeric) AS total_paid_num,
		count(DISTINCT td.transaction_id) AS total_unique_orders
	FROM
		customer_detail cd 
		LEFT JOIN transaction_detail td ON td.customer_id  = cd.customer_id
		LEFT JOIN payment_detail pd ON pd.id = td.payment_method 
	WHERE 
		EXISTS (
		SELECT 1 FROM order_detail od 
		WHERE od.customer_id = cd.customer_id 
		AND od.is_net = 1
		AND od.transaction_id = td.transaction_id 
		)
	GROUP BY 
		1,2
)
SELECT 
	province,
	payment_method,
	'Rp ' || REPLACE(TO_CHAR(total_paid_num, 'FM999,999,999,999'), ',', '.') AS total_paid,
	total_unique_orders,
	round((total_paid_num / sum(total_paid_num) OVER (PARTITION BY province)) * 100, 2) || ' %' AS payment_contribution
FROM 
	province_payment
ORDER BY 
	province,
	total_paid_num DESC
LIMIT 5;`,
      tables: [
        {
          province: "Aceh",
          payment_method: "Digital Wallet",
          total_paid: "Rp 1.554.999.197",
          total_unique_orders: 189,
          payment_contribution: "21.47 %",
        },
        {
          province: "Aceh",
          payment_method: "Virtual Account",
          total_paid: "Rp 1.520.818.177",
          total_unique_orders: 168,
          payment_contribution: "21.00 %",
        },
        {
          province: "Aceh",
          payment_method: "Credit Card Payment",
          total_paid: "Rp 1.015.118.398",
          total_unique_orders: 82,
          payment_contribution: "14.02 %",
        },
        {
          province: "Aceh",
          payment_method: "QRIS Payment",
          total_paid: "Rp 948.985.262",
          total_unique_orders: 134,
          payment_contribution: "13.10 %",
        },
        {
          province: "Aceh",
          payment_method: "Over-the-Counter Payment",
          total_paid: "Rp 837.378.434",
          total_unique_orders: 85,
          payment_contribution: "11.56 %",
        },
      ],
    },
    {
      id: 2,
      title: "New vs. Existing Customer Contribution by Province",
      value: "Customer Lifecycle",
      desc: "Identifies customers who made their first purchase within the last 12 months (New) versus those who started earlier (Existing). For each province, it calculates total revenue and customer count per group, and measures each group’s percentage contribution to the province’s overall revenue. This helps business teams understand where new customer growth is happening and which provinces rely most on existing customers.",
      skills: ["join", "exist", "case when", "aggregate functions"],
      sql: `WITH customer_stats AS (
	SELECT 
		customer_id ,
		CASE 
			WHEN min(od.order_date) >= (
				SELECT max(od2.order_date) - INTERVAL '12 month' FROM order_detail od2
				)
			THEN 'New Customer'
			ELSE 'Existing Customer'
		END AS customer_status
	FROM
		order_detail od 
	WHERE 
		od.is_net =1
	GROUP BY
		customer_id 
)
SELECT 
	cd.province,
	cs.customer_status,
	count(DISTINCT cd.customer_id) AS total_unique_customer,
	'Rp ' || REPLACE(TO_CHAR(sum(td.total_paid), 'FM999,999,999,999'), ',', '.') AS total_income,
	round((sum(td.total_paid::numeric) / (sum(sum(td.total_paid::numeric)) OVER (PARTITION BY cd.province))) * 100, 2) || ' %' AS customer_type_contribution
FROM
	customer_detail cd 
	JOIN customer_stats cs ON cs.customer_id = cd.customer_id 
	JOIN transaction_detail td  ON cd.customer_id = td.customer_id
WHERE EXISTS (
    SELECT 1 FROM order_detail od 
    WHERE od.customer_id = cd.customer_id 
      AND od.transaction_id = td.transaction_id 
      AND od.is_net = 1
)
GROUP BY 
	cd.province,
	cs.customer_status
ORDER BY 
	cd.province
LIMIT 5;`,
      tables: [
        {
          province: "Aceh",
          customer_status: "Existing Customer",
          total_unique_customer: 306,
          total_income: "Rp 7.158.502.722",
          customer_type_contribution: "98.85 %",
        },
        {
          province: "Aceh",
          customer_status: "New Customer",
          total_unique_customer: 20,
          total_income: "Rp 83.622.934",
          customer_type_contribution: "1.15 %",
        },
        {
          province: "Bali",
          customer_status: "Existing Customer",
          total_unique_customer: 255,
          total_income: "Rp 6.103.776.399",
          customer_type_contribution: "95.97 %",
        },
        {
          province: "Bali",
          customer_status: "New Customer",
          total_unique_customer: 25,
          total_income: "Rp 256.053.734",
          customer_type_contribution: "4.03 %",
        },
        {
          province: "Banten",
          customer_status: "Existing Customer",
          total_unique_customer: 282,
          total_income: "Rp 6.034.089.728",
          customer_type_contribution: "99.55 %",
        },
      ],
    },
  ],
  aggregate: [
    {
      id: 1,
      title: "Descriptive Statistics of Order Value per Product Category",
      value: "Category Value Profile",
      desc: "For each product category, compute key statistical measures of transaction values (using after_discount per order line, aggregated per order and category). Includes mean, median, standard deviation, min/max, quartiles (IQR), 95th percentile as outlier threshold, and correlation between order value and number of items in the order. Only completed transactions (is_net = 1) are considered. This helps identify categories with high average order value, volatile spending, or strong basket‑size correlation.",
      skills: [
        "avg",
        "stddev",
        "min",
        "max",
        "count",
        "percentile_cont ( )",
        "corr ( )",
      ],
      sql: `WITH order_category_totals AS (
    SELECT 
        od.order_id,
        pd.category,
        SUM(od.after_discount) AS order_value,
        SUM(od.quantity) AS items_in_order
    FROM order_detail od
    JOIN product_detail pd ON od.sku_id = pd.sku_id
    WHERE od.is_net = 1
    GROUP BY od.order_id, pd.category
)
SELECT 
    category,
    COUNT(*) AS num_orders,
    ROUND(AVG(order_value)::NUMERIC, 2) AS mean_order_value,
    ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY order_value)::NUMERIC, 2) AS median_order_value,
    ROUND(STDDEV(order_value)::NUMERIC, 2) AS std_deviation,
    ROUND(MIN(order_value)::NUMERIC, 2) AS min_value,
    ROUND(MAX(order_value)::NUMERIC, 2) AS max_value,
    ROUND(PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY order_value)::NUMERIC, 2) AS p25,
    ROUND(PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY order_value)::NUMERIC, 2) AS p75,
    ROUND((PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY order_value) - 
           PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY order_value))::NUMERIC, 2) AS iqr,
    ROUND(PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY order_value)::NUMERIC, 2) AS p95_threshold,
    ROUND(CORR(order_value, items_in_order)::NUMERIC, 4) AS value_vs_items_corr
FROM order_category_totals
GROUP BY category
ORDER BY mean_order_value DESC
LIMIT 5;`,
      tables: [
        {
          category: "Electronics",
          num_orders: 1093,
          mean_order_value: 23008834.69,
          median_order_value: 18382853.0,
          std_deviation: 18112056.52,
          min_value: 894934.0,
          max_value: 144334310.0,
          p25: 12839619.0,
          p75: 24747113.0,
          iqr: 11907494.0,
          p95_threshold: 55115176.6,
          value_vs_items_corr: 0.8167,
        },
        {
          category: "Gaming Gear",
          num_orders: 1146,
          mean_order_value: 10594038.0,
          median_order_value: 8321426.0,
          std_deviation: 7990343.54,
          min_value: 51200.0,
          max_value: 58707752.0,
          p25: 5696420.0,
          p75: 12429330.0,
          iqr: 6732910.0,
          p95_threshold: 26435333.0,
          value_vs_items_corr: 0.758,
        },
        {
          category: "Beauty & Personal Care",
          num_orders: 2195,
          mean_order_value: 4302327.46,
          median_order_value: 597162.0,
          std_deviation: 27701942.24,
          min_value: 12351.0,
          max_value: 360362406.0,
          p25: 397863.0,
          p75: 841688.0,
          iqr: 443825.0,
          p95_threshold: 2325268.2,
          value_vs_items_corr: 0.8995,
        },
        {
          category: "Fashion & Footwear",
          num_orders: 2216,
          mean_order_value: 4138967.56,
          median_order_value: 595833.0,
          std_deviation: 25458983.73,
          min_value: 18669.0,
          max_value: 321056679.0,
          p25: 402105.0,
          p75: 854544.0,
          iqr: 452439.0,
          p95_threshold: 2255446.5,
          value_vs_items_corr: 0.9306,
        },
        {
          category: "Sports Equipment",
          num_orders: 1119,
          mean_order_value: 3936431.87,
          median_order_value: 1220977.0,
          std_deviation: 26873523.73,
          min_value: 73374.0,
          max_value: 344555168.0,
          p25: 857980.0,
          p75: 1800927.5,
          iqr: 942947.5,
          p95_threshold: 4352336.4,
          value_vs_items_corr: 0.9842,
        },
      ],
    },
    {
      id: 2,
      title: "Customer Spending Distribution with Quintile Analysis",
      value: "Customer Monetary Value Tiers",
      desc: "For each customer, calculate total spending (after_discount from completed orders), number of unique orders, and average order value. Then segment all customers into five quintiles based on total spending using NTILE(5). For each quintile (1 = top 20% spenders, 5 = bottom 20%), compute aggregated statistics: customer count, average total spent, median total spent, min/max spent, and average number of orders. This reveals how concentrated spending is among top customers and helps define VIP segments.",
      skills: ["ntile ( )", "sum", "count distinct", "avg"],
      sql: `WITH customer_agg AS (
	SELECT 
		customer_id,
		sum(after_discount) AS total_spent,
		count(DISTINCT order_id) AS total_unique_order,
		NTILE(5) OVER (ORDER BY sum(after_discount) DESC) AS quantile
	FROM 
		order_detail od
	WHERE 
		is_net = 1
	GROUP BY 
		customer_id 
), customer_statics AS (
	SELECT 
		quantile,
		count(customer_id) AS num_of_customer,
		ROUND(AVG(total_spent)::NUMERIC, 2) AS avg_total_spent,
		ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY total_spent)::NUMERIC, 2) AS median_total_spent,
		round(min(total_spent),2) AS min_spent,
		round(max(total_spent),2) AS max_spent,
		round(avg(total_unique_order),2) AS avg_orders_per_customer
	FROM 
		customer_agg
	GROUP BY
		quantile
	ORDER BY 
		quantile 
)
SELECT 
	quantile,
	num_of_customer,
	'Rp ' || REPLACE(TO_CHAR(avg_total_spent, 'FM999,999,999,999'), ',', '.') AS avg_total_spent,
	'Rp ' || REPLACE(TO_CHAR(median_total_spent, 'FM999,999,999,999'), ',', '.') AS median_total_spent,
	'Rp ' || REPLACE(TO_CHAR(min_spent, 'FM999,999,999,999'), ',', '.') AS min_spent,
	'Rp ' || REPLACE(TO_CHAR(max_spent, 'FM999,999,999,999'), ',', '.') AS max_spent,
	avg_orders_per_customer
FROM 
	customer_statics`,
      tables: [
        {
          quantile: 1,
          num_of_customer: 916,
          avg_total_spent: "Rp 69.178.673",
          median_total_spent: "Rp 39.249.422",
          min_spent: "Rp 21.280.001",
          max_spent: "Rp 453.652.233",
          avg_orders_per_customer: 6.73,
        },
        {
          quantile: 2,
          num_of_customer: 916,
          avg_total_spent: "Rp 13.445.473",
          median_total_spent: "Rp 12.901.743",
          min_spent: "Rp 7.699.477",
          max_spent: "Rp 21.279.618",
          avg_orders_per_customer: 5.37,
        },
        {
          quantile: 3,
          num_of_customer: 916,
          avg_total_spent: "Rp 4.758.468",
          median_total_spent: "Rp 4.489.702",
          min_spent: "Rp 2.976.498",
          max_spent: "Rp 7.696.808",
          avg_orders_per_customer: 4.84,
        },
        {
          quantile: 4,
          num_of_customer: 915,
          avg_total_spent: "Rp 1.868.698",
          median_total_spent: "Rp 1.795.483",
          min_spent: "Rp 1.069.064",
          max_spent: "Rp 2.975.899",
          avg_orders_per_customer: 3.12,
        },
        {
          quantile: 5,
          num_of_customer: 915,
          avg_total_spent: "Rp 493.726",
          median_total_spent: "Rp 485.750",
          min_spent: "Rp 9.968",
          max_spent: "Rp 1.068.400",
          avg_orders_per_customer: 1.72,
        },
      ],
    },
  ],
};
