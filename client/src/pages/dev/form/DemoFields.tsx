import { FormCell, FormDivider, FormGroup, FormItem, FormList, FormRow, input } from "@/components/Form"
import type { useDemoForm } from "./demo"

const Text = ({ name, value, onChange }: { name: string; value: string; onChange: (v: string) => void }) => (
  <input name={name} className={input} value={value} onChange={(e) => onChange(e.target.value)} />
)

// The same fields in every layout, so only the layout changes between demos.
export const DemoFields = ({ form }: { form: ReturnType<typeof useDemoForm> }) => {
  const v = form.values
  return (
    <>
      <FormGroup title="Details">
        <FormRow>
          <FormCell grow>
            <Text name="name" value={v.name} onChange={(x) => form.setValue("name", x)} />
          </FormCell>
          <FormCell basis="6rem">
            <Text name="unit" value={v.unit} onChange={(x) => form.setValue("unit", x)} />
          </FormCell>
        </FormRow>
        <FormRow layout="grid" cols={2} divider="top">
          <Text name="reps.min" value={v.reps.min} onChange={(x) => form.setValue("reps.min", x)} />
          <Text name="reps.max" value={v.reps.max} onChange={(x) => form.setValue("reps.max", x)} />
        </FormRow>
      </FormGroup>
      <FormDivider label="Optional" />
      <FormList>
        <FormItem label="Name" name="name">
          <Text name="name" value={v.name} onChange={(x) => form.setValue("name", x)} />
        </FormItem>
        <FormItem label="Per" hint="Amount the numbers are for" name="per">
          <Text name="per" value={v.per} onChange={(x) => form.setValue("per", x)} />
        </FormItem>
        <FormItem label="Created" readOnly>
          8 Dec 2026
        </FormItem>
      </FormList>
    </>
  )
}
