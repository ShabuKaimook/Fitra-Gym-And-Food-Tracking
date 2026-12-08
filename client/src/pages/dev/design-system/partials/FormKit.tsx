import { Button } from "@/components/Button"
import { Form, FormItem, FormList } from "@/components/Form"
import { useState } from "react"
import { DemoFields } from "../../form/DemoFields"
import { useDemoForm } from "../../form/demo"
import { Demo, Section } from "./Section"

const SheetDemo = () => {
  const [saved, setSaved] = useState<string>()
  const form = useDemoForm((p) => setSaved(JSON.stringify(p)))
  return (
    <Demo name="Form variant=sheet" from="@/components/Form">
      <div className="rounded-3xl border border-dashed border-line p-4">
        <Form form={form} id="demo-sheet-form" variant="sheet">
          <DemoFields form={form} />
          <Button type="submit">Save</Button>
        </Form>
      </div>
      <p className="m-0 text-xs text-ink-2">Save runs the schema first. Payload: {saved ?? "none yet"}</p>
    </Demo>
  )
}

export const FormKit = () => (
  <Section title="Form kit" id="ds-formkit">
    <SheetDemo />
    <Demo name="FormList columns=2" from="@/components/Form">
      <FormList columns={2} divider="vertical">
        <FormItem label="Calories" readOnly>
          165
        </FormItem>
        <FormItem label="Protein" readOnly>
          31 g
        </FormItem>
        <FormItem label="Carbs" readOnly>
          0 g
        </FormItem>
        <FormItem label="Fat" readOnly>
          3.6 g
        </FormItem>
      </FormList>
    </Demo>
  </Section>
)
