import { Button } from "@/components/Button"
import { Form, FormCell, FormDivider, FormGroup, FormItem, FormList, FormRow, input } from "@/components/Form"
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

const Box = ({ placeholder }: { placeholder: string }) => <input className={input} placeholder={placeholder} />

export const FormKit = () => (
  <Section title="Form kit" id="ds-formkit">
    <SheetDemo />
    <Demo name="FormRow layout=flex + FormCell grow / basis" from="@/components/Form">
      <FormRow>
        <FormCell grow>
          <Box placeholder="Name (grow)" />
        </FormCell>
        <FormCell basis="6rem">
          <Box placeholder="Unit" />
        </FormCell>
      </FormRow>
    </Demo>
    <Demo name="FormRow layout=grid cols=3 + FormCell span=2" from="@/components/Form">
      <FormRow layout="grid" cols={3}>
        <Box placeholder="1" />
        <Box placeholder="2" />
        <Box placeholder="3" />
        <FormCell span={2}>
          <Box placeholder="span 2" />
        </FormCell>
        <Box placeholder="1" />
      </FormRow>
    </Demo>
    <Demo name="FormRow cols={{ sm: 2, lg: 4 }} (1 → 2 → 4 fields)" from="@/components/Form">
      <FormRow layout="grid" cols={{ sm: 2, lg: 4 }}>
        <Box placeholder="1" />
        <Box placeholder="2" />
        <Box placeholder="3" />
        <Box placeholder="4" />
      </FormRow>
    </Demo>
    <Demo name="FormRow divider=top" from="@/components/Form">
      <FormGroup>
        <FormRow layout="grid" cols={2}>
          <Box placeholder="Min" />
          <Box placeholder="Max" />
        </FormRow>
        <FormRow layout="grid" cols={2} divider="top">
          <Box placeholder="Min" />
          <Box placeholder="Max" />
        </FormRow>
      </FormGroup>
    </Demo>
    <Demo name="FormGroup title + FormDivider label" from="@/components/Form">
      <FormGroup title="Details">
        <FormRow>
          <FormCell grow>
            <Box placeholder="Name" />
          </FormCell>
        </FormRow>
      </FormGroup>
      <FormDivider label="Optional" />
      <FormGroup title="Notes">
        <Box placeholder="Note" />
      </FormGroup>
    </Demo>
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
