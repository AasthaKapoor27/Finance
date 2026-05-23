// import React from "react";
// import CategoryReport from "./CategoryReport";

// const Finance = () => (
//   <CategoryReport
//     title="💰 Finance Management Report"
//     endpoint="http://10.67.5.129:5000/api/report/finance"
//   />
// );

// export default Finance;

import React from "react";
import CategoryReport from "./CategoryReport";

const Finance = () => (
  <CategoryReport
    title="💰 Finance Management Report"
    endpoint={`${import.meta.env.VITE_API_BASE_URL ?? ""}/api/report/finance`}
  />
);

export default Finance;
