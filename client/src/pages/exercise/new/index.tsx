import { ExerciseForm } from "@/components/ExerciseForm"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useNavigate } from "react-router-dom"

// New exercise (wireframe 1n) as its own page. The split builder opens the same form as a sheet instead.
// shortcut: back to Gym until the exercise library page exists; send it there then.
const ExerciseNewPage = () => {
  const navigate = useNavigate()
  return (
    <ExerciseForm
      formId="exercise-form"
      backTo={ROUTE_PATHS.GYM}
      onSaved={() => navigate(ROUTE_PATHS.GYM, { replace: true })}
    />
  )
}

export default ExerciseNewPage
