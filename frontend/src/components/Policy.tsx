// import React from "react";
// import CategoryReport from "./CategoryReport";

// const Policy = () => (
//   <CategoryReport
//     title="🛡️ Policy Manager Report"
//     endpoint="http://10.67.5.129:5000/api/report/policy"
//   />
// );

// export default Policy;

import React from "react";
import CategoryReport from "./CategoryReport";

const Policy = () => (
  <CategoryReport                        
    title="🛡️ Policy Manager Report"
    endpoint={`${import.meta.env.VITE_API_BASE_URL ?? ""}/api/report/policy`}
  />
);

export default Policy;
