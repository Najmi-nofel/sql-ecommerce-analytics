import React from "react";
import { Badge } from "./ui/badge";
import { DatabaseIcon, PercentDiamond } from "lucide-react";
import Query from "./Query";

function Header() {
  return (
    <div className="py-16 px-10">
      <Badge className="p-4 text-accent-foreground text-2xl">
        <DatabaseIcon className="text-muted-foreground" />
        <span className="mx-2">PostgreSQL</span>
        <PercentDiamond />
        <span className="mx-2">Advanced SQL</span>
      </Badge>

      <div className="flex flex-col md:flex-row items-center mt-4 gap-8">
        <div className="flex-1 space-y-10">
          <h1 className="scroll-m-20 text-start text-5xl font-extrabold tracking-tight text-balance w-2xl">
            E-commerce <span className="font-mono text-primary">Analytics</span>{" "}
            Platform
          </h1>
          <p className="text-muted-foreground leading-relaxed text-lg mb-5">
            A comprehensive PostgreSQL portfolio demonstrating real-world
            analytical queries on a retail dataset — featuring CTEs, window
            functions, multi-table joins, and advanced aggregations.
          </p>
          <div className="flex flex-wrap gap-3">
            <Badge variant="outline" className="text-base">
              CTE
            </Badge>
            <Badge variant="outline" className="text-base">
              Window Function
            </Badge>
            <Badge variant="outline" className="text-base">
              Join
            </Badge>
            <Badge variant="outline" className="text-base">
              Group By
            </Badge>
            <Badge variant="outline" className="text-base">
              Filter
            </Badge>
            <Badge variant="outline" className="text-base">
              Partition By
            </Badge>
          </div>
        </div>
        <div className="flex-1 w-full max-w-xl min-w-0">
          <Query>
            {`-- Customer Lifetime Value \nSELECT  full_name,province,value_tier,total_orders,'Rp ' || REPLACE(TO_CHAR(lifetime_value, 'FM999,999,999,999'), ',', '.') AS lifetime_value,'Rp ' || REPLACE(TO_CHAR(avg_order_value, 'FM999,999,999,999'), ',', '.') AS avg_order_value, customer_lifespan_days, 'Rp ' || REPLACE(TO_CHAR(COALESCE(predicted_annual_value,0), 'FM999,999,999,999'), ',', '.') AS predicted_annual_value,ROUND(revenue_percentile::numeric * 100, 1) AS percentile_rank,lifetime_value AS lifetime_value_1 FROM customer_tiers ORDER BY lifetime_value_1 DESC;`}
          </Query>
        </div>
      </div>
    </div>
  );
}

export default Header;
