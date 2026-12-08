import { Form } from "@/components/Form"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useState } from "react"
import { DemoFields } from "./DemoFields"
import { useDemoForm } from "./demo"

// Dev only, a full-screen route: the page variant of Form with its header, SaveBar (md and up) and the
// docked mobile bar. Not linked from the nav.
const FormDemoPage = () => {
  const [saved, setSaved] = useState<string>()
  const form = useDemoForm((p) => setSaved(JSON.stringify(p)))
  return (
    <Form
      form={form}
      id="demo-page-form"
      title="Form demo"
      crumb="Dev /"
      backTo={ROUTE_PATHS.DEV_DESIGN_SYSTEM}
      submitLabel="Save demo"
    >
      <DemoFields form={form} />
      <p className="m-0 text-xs text-ink-2">Payload: {saved ?? "none yet"}</p>
    </Form>
  )
}

export default FormDemoPage
