import { Clock3, MapPin, PackageSearch, RotateCcw } from "lucide-react";

const services = [
  { title: "India shipping", description: "Checkout accepts delivery addresses in India.", Icon: MapPin },
  { title: "Delivery estimates", description: "Shipping rates and delivery windows will be published at launch.", Icon: Clock3 },
  { title: "Order tracking", description: "The checkout result shows test payment status. Shipment tracking is pending.", Icon: PackageSearch },
  { title: "Returns", description: "Return terms will be published before live orders open.", Icon: RotateCcw },
];

export default function StoreServices() {
  return (
    <section className="store-services" id="shipping" aria-labelledby="shipping-title">
      <h2 id="shipping-title">Shipping &amp; Returns</h2>
      <ul>
        {services.map(({ title, description, Icon }) => (
          <li key={title}>
            <span className="service-icon" aria-hidden="true"><Icon size={22} strokeWidth={1.7} /></span>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
