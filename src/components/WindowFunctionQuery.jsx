import React from "react";
import QuerySection from "./QuerySection";
import { queryDataStore } from "@/lib/queryDataStore";

function WindowFunctionQuery() {
  const querys = queryDataStore.windowFunction;
  const title = "Window Functions";
  const description =
    "Window functions compute values across related rows without collapsing them into groups. These examples use ranking, cumulative sums, moving averages, and lag/lead comparisons.";
  return (
    <QuerySection
      data={querys}
      sectionTitle={title}
      sectionDescription={description}
      sectionId="windown-function"
    ></QuerySection>
  );
}

export default WindowFunctionQuery;
