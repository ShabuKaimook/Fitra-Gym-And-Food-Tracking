import { createContext, useContext } from "react"
import type { FormErrors } from "@/hooks/useForm"

// Form hands its errors down so FormItem (and later field components) can show theirs without
// being passed `form` every time.
export const FormErrorsContext = createContext<FormErrors>({})
export const useFormErrors = () => useContext(FormErrorsContext)
