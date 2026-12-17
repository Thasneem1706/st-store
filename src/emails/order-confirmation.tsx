import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from "@react-email/components";

/**
 * The order confirmation email, written with React Email. Email apps only
 * understand simple HTML with inline styles, which these components produce.
 * The logo is built from text (not an image) so it shows in every email app.
 */

export type OrderConfirmationEmailProps = {
  customerName: string;
  orderNumber: string;
  orderUrl: string;
  items: { name: string; size: number; quantity: number; lineTotal: string }[];
  total: string;
  addressLines: string[];
};

const colors = { text: "#111111", muted: "#525252", yellow: "#FACC15", border: "#E5E5E5" };

export function OrderConfirmationEmail({
  customerName,
  orderNumber,
  orderUrl,
  items,
  total,
  addressLines,
}: OrderConfirmationEmailProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>Your ST order {orderNumber} is confirmed</Preview>
      <Body style={{ backgroundColor: "#ffffff", color: colors.text, fontFamily: "Arial, Helvetica, sans-serif" }}>
        <Container style={{ maxWidth: "560px", padding: "24px" }}>
          <Text
            style={{
              display: "inline-block",
              backgroundColor: colors.yellow,
              color: colors.text,
              fontSize: "20px",
              fontWeight: 800,
              padding: "6px 12px",
              borderRadius: "8px",
              margin: 0,
            }}
          >
            ST
          </Text>

          <Heading as="h1" style={{ fontSize: "24px", margin: "24px 0 8px" }}>
            Thank you for your order, {customerName}!
          </Heading>
          <Text style={{ color: colors.muted, margin: 0 }}>
            Order <strong style={{ color: colors.text }}>{orderNumber}</strong> is paid and we’re
            getting it ready.
          </Text>

          <Hr style={{ borderColor: colors.border, margin: "24px 0" }} />

          {items.map((item, index) => (
            <Row key={index} style={{ marginBottom: "8px" }}>
              <Column>
                <Text style={{ margin: 0, fontWeight: 600 }}>{item.name}</Text>
                <Text style={{ margin: 0, color: colors.muted, fontSize: "14px" }}>
                  Size {item.size} · Qty {item.quantity}
                </Text>
              </Column>
              <Column align="right">
                <Text style={{ margin: 0 }}>{item.lineTotal}</Text>
              </Column>
            </Row>
          ))}

          <Hr style={{ borderColor: colors.border, margin: "16px 0" }} />
          <Row>
            <Column>
              <Text style={{ margin: 0, fontWeight: 700 }}>Total (VAT included)</Text>
            </Column>
            <Column align="right">
              <Text style={{ margin: 0, fontWeight: 700 }}>{total}</Text>
            </Column>
          </Row>

          {addressLines.length > 0 && (
            <Section style={{ marginTop: "24px" }}>
              <Text style={{ margin: "0 0 4px", fontWeight: 600 }}>Delivering to</Text>
              {addressLines.map((line) => (
                <Text key={line} style={{ margin: 0, color: colors.muted }}>
                  {line}
                </Text>
              ))}
            </Section>
          )}

          <Section style={{ marginTop: "32px" }}>
            {/* Dark text on yellow, like the website */}
            <Link
              href={orderUrl}
              style={{
                backgroundColor: colors.yellow,
                color: colors.text,
                fontWeight: 700,
                padding: "12px 20px",
                borderRadius: "8px",
                textDecoration: "none",
              }}
            >
              View your order
            </Link>
          </Section>

          <Text style={{ marginTop: "40px", fontSize: "12px", color: colors.muted }}>
            Demo store: payments are in test mode. No real money was taken.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

/** Example data for previewing the template. */
OrderConfirmationEmail.PreviewProps = {
  customerName: "Sara",
  orderNumber: "A1B2C3D4",
  orderUrl: "http://localhost:3000/account/orders",
  items: [{ name: "Ridge Chelsea Boot", size: 42, quantity: 1, lineTotal: "AED 649.00" }],
  total: "AED 649.00",
  addressLines: ["Villa 12, Al Wasl Road", "Dubai", "AE"],
} satisfies OrderConfirmationEmailProps;

export default OrderConfirmationEmail;
