import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Hexagon, Minus } from "lucide-react";
import { Badge } from "./ui/badge";
import { Description, Headings, Title } from "./Headings";
import { ScrollArea } from "./ui/scroll-area";

function Schema() {
  const tables = [
    {
      id: 1,
      title: "order_detail",
      columns: [
        { name: "order_id", constraint: ["PK"], type: "VARCHAR" },
        { name: "transaction_id", constraint: ["FK"], type: "VARCHAR" },
        { name: "customer_id", constraint: ["FK"], type: "VARCHAR" },
        { name: "order_date", constraint: [], type: "DATE" },
        { name: "channel_type", constraint: [], type: "VARCHAR" },
        { name: "sku_id", constraint: ["FK"], type: "VARCHAR" },
        { name: "quantity", constraint: [], type: "INT" },
        { name: "price", constraint: [], type: "NUMERIC" },
        { name: "before_discount", constraint: [], type: "NUMERIC" },
        { name: "discount_item", constraint: [], type: "NUMERIC" },
        { name: "after_discount", constraint: [], type: "NUMERIC" },
        { name: "is_gross", constraint: [], type: "BOOLEAN" },
        { name: "is_valid", constraint: [], type: "BOOLEAN" },
        { name: "is_net", constraint: [], type: "BOOLEAN" },
      ],
    },
    {
      id: 2,
      title: "customer_detail",
      columns: [
        { name: "customer_id", constraint: ["PK"], type: "VARCHAR" },
        { name: "registration_date", constraint: [], type: "DATE" },
        { name: "customer_name", constraint: [], type: "VARCHAR" },
        { name: "customer_type", constraint: [], type: "VARCHAR" },
        { name: "dob", constraint: [], type: "DATE" },
        { name: "province", constraint: [], type: "VARCHAR" },
        { name: "registration_channel", constraint: [], type: "VARCHAR" },
      ],
    },
    {
      id: 3,
      title: "transaction_detail",
      columns: [
        { name: "transaction_id", constraint: ["PK"], type: "VARCHAR" },
        { name: "transaction_date", constraint: [], type: "DATE" },
        { name: "customer_id", constraint: ["FK"], type: "VARCHAR" },
        { name: "payment_method", constraint: ["FK"], type: "VARCHAR" },
        { name: "before_tax", constraint: [], type: "NUMERIC" },
        { name: "tax", constraint: [], type: "NUMERIC" },
        { name: "after_tax", constraint: [], type: "NUMERIC" },
        { name: "shipping_cost", constraint: [], type: "NUMERIC" },
        { name: "transaction_discount", constraint: [], type: "NUMERIC" },
        { name: "total_paid", constraint: [], type: "NUMERIC" },
      ],
    },
    {
      id: 4,
      title: "product_detail",
      columns: [
        { name: "sku_id", constraint: ["PK"], type: "VARCHAR" },
        { name: "category", constraint: [], type: "VARCHAR" },
        { name: "brand", constraint: [], type: "VARCHAR" },
        { name: "product", constraint: [], type: "VARCHAR" },
        { name: "variant", constraint: [], type: "VARCHAR" },
        { name: "sku_name", constraint: [], type: "VARCHAR" },
        { name: "price", constraint: [], type: "NUMERIC" },
        { name: "cogs", constraint: [], type: "NUMERIC" },
      ],
    },
    {
      id: 5,
      title: "funnel_detail",
      columns: [
        { name: "funnel_id", constraint: ["PK"], type: "VARCHAR" },
        { name: "sku_id", constraint: ["FK"], type: "VARCHAR" },
        { name: "channel_source", constraint: [], type: "VARCHAR" },
        { name: "funnel_date", constraint: [], type: "DATE" },
        { name: "status", constraint: [], type: "VARCHAR" },
        { name: "customer_id", constraint: ["FK"], type: "VARCHAR" },
        { name: "event", constraint: [], type: "VARCHAR" },
        { name: "order_id", constraint: ["FK"], type: "VARCHAR" },
      ],
    },
    {
      id: 6,
      title: "payment_detail",
      columns: [
        { name: "id", constraint: ["PK"], type: "INT" },
        { name: "payment_method", constraint: ["unique"], type: "VARCHAR" },
      ],
    },
  ];
  return (
    <div className="py-16 px-10" id="schema">
      <Headings>
        <Title>Schema Overview</Title>
        <Description>
          Six relational tables modelling a retail e-commerce platform, with
          primary keys, foreign keys, and meaningful business columns used
          throughout all queries.
        </Description>
      </Headings>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tables.map((table) => (
          <Card className="my-2 py-2" key={table.id}>
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="text-orange-300 font-mono text-sm flex">
                {table.title}
              </CardTitle>
              <Badge className="bg-orange-900/20 text-orange-400 border border-orange-800/50 px-2 py-0.5 text-[10px] font-bold">
                PK
              </Badge>
            </CardHeader>
            <div className="w-full flex justify-center">
              <div className="h-px w-11/12 bg-linear-to-r from-accent via-primary to-accent opacity-50"></div>
            </div>
            <CardContent>
              <ScrollArea className="p-0 m-0 h-72">
                <div className="flex flex-col space-y-1.5 h-52">
                  {table.columns.map((column, index) => (
                    <div
                      key={index}
                      className="flex items-center rounded justify-between  hover:bg-slate-800/40 transition-colors cursor-default group"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-6 h-6 rounded flex items-center justify-center border ${column.constraint.includes("PK") ? "bg-orange-950/30 border-orange-800/30" : "bg-slate-800 border-slate-700"}`}
                        >
                          {column.constraint.length > 0 ? (
                            <Hexagon
                              className={`w-3 h-3 ${column.constraint.includes("PK") ? "text-orange-400" : "text-green-400"}`}
                            />
                          ) : (
                            <Minus className="w-3 h-3 text-slate-600" />
                          )}
                        </div>
                        <span className="font-mono text-sm font-semibold group-hover:text-white">
                          {column.name}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-500 uppercase">
                        {column.type}
                      </span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default Schema;
