import { useSearchParams } from "react-router-dom"
import { FoodForm } from "./index"

// New food: ?name (from the food log's search) is what the name starts as.
const FoodCreatePage = () => {
  const [params] = useSearchParams()
  return <FoodForm mode="create" initData={{ name: params.get("name") ?? "", per: 100, unit: "g" }} />
}

export default FoodCreatePage
