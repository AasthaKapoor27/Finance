// import React from "react";
// import CategoryReport from "./CategoryReport";

// const Community = () => (
//   <CategoryReport
//     title="👥 Community Member Report"
//     endpoint="http://10.67.5.129:5000/api/report/community"
//   />
// );

// export default Community;

import React from "react";
import CategoryReport from "./CategoryReport";

const Community = () => (
  <CategoryReport
    title="👥 Community Member Report"
    endpoint={`${import.meta.env.VITE_API_BASE_URL ?? ""}/api/report/community`}
  />
);

export default Community;
