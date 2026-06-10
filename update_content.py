
with open('c:\\Users\\patil\\Desktop\\carrental\\index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Hero content
content = content.replace('Premium Car Rental Since 2010', 'Est. 2016 — Luxury Car Rentals')
content = content.replace('Experience unmatched luxury on the road. Choose from our handpicked fleet of exotic, premium and business cars — delivered to your door.', 'Discover our premium selection of luxury, sports, and electric vehicles. Book your perfect ride today, available for delivery across major cities.')

# Search locations
new_locations = '<option>All Locations</option><option>Los Angeles</option><option>Miami</option><option>New York</option><option>Dubai</option><option>London</option><option>Paris</option>'
content = content.replace('<option>All Locations</option><option>Chennai</option><option>Madurai</option><option>Coimbatore</option><option>Salem</option><option>Kanyakumari</option>', new_locations)

# Stats
content = content.replace('data-target="4800"', 'data-target="6500"')
content = content.replace('data-target="120"', 'data-target="180"')
content = content.replace('data-target="35"', 'data-target="50"')
content = content.replace('data-target="14"', 'data-target="18"')
content = content.replace('Happy Customers', 'Satisfied Clients')
content = content.replace('Premium Vehicles', 'Luxury Cars')
content = content.replace('Pickup Locations', 'Global Destinations')
content = content.replace('Years of Excellence', 'Years in Business')

with open('c:\\Users\\patil\\Desktop\\carrental\\index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print('Updated content!')
