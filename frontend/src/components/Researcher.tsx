// import React from "react";
// import CategoryReport from "./CategoryReport";

// const Researcher = () => (
//   <CategoryReport
//     title="🔍 Researcher Report"
//     endpoint="http://10.67.5.129:5000/api/report/researcher"
//   />
// );

// export default Researcher;

import React from "react";
import CategoryReport from "./CategoryReport";

const Researcher = () => (
  <CategoryReport
    title="🔍 Researcher Report"
    endpoint={`${import.meta.env.VITE_API_BASE_URL ?? ""}/api/report/researcher`}
  />
);

export default Researcher;
