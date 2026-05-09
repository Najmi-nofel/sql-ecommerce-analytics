import { queryDataStore } from "@/lib/queryDataStore.js";
import React from "react";
import QuerySection from "./QuerySection";

function CteQuery() {
  const title = "CTE Query";
  const description = `CTEs break complex queries into readable, named building blocks. These
          examples cover standard multi-step CTEs and recursive category
          traversal.`;
  const querys = Array.isArray(queryDataStore.cte) ? queryDataStore.cte : [];

  return (
    <QuerySection
      sectionId="cte"
      data={querys}
      sectionTitle={title}
      sectionDescription={description}
    ></QuerySection>
  );
}

export default CteQuery;
