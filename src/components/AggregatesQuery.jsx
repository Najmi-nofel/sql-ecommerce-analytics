import React from "react";
import QuerySection from "./QuerySection";
import { queryDataStore } from "@/lib/queryDataStore";

function AggregatesQuery() {
  const data = queryDataStore.aggregate;
  const title = "Aggregate Query";
  const description =
    "Aggregations summarise large datasets into actionable metrics. These examples cover FILTER, GROUPING SETS, and statistical aggregates.";
  return (
    <QuerySection
      data={data}
      sectionTitle={title}
      sectionDescription={description}
      sectionId="aggregates"
    ></QuerySection>
  );
}

export default AggregatesQuery;
