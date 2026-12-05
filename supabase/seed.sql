-- Demonstration inventory only. These records are not live supplier availability.
insert into public.flights (airline,flight_number,origin_code,destination_code,departure_at,arrival_at,stops,cabin,price_usd)
values
('Qatar Airways','QR 1406','LOS','LIS','2026-06-12 09:45:00+01','2026-06-12 06:20:00+00',1,'Economy',684),
('Air France','AF 149','LOS','LIS','2026-06-12 22:10:00+01','2026-06-13 12:50:00+01',1,'Economy',742),
('Turkish Airlines','TK 626','LOS','LIS','2026-06-12 20:30:00+01','2026-06-13 11:15:00+01',1,'Economy',618),
('Emirates','EK 314','LOS','NRT','2026-06-14 14:20:00+01','2026-06-15 12:10:00+09',1,'Economy',918)
on conflict do nothing;

insert into public.hotels (name,city,country,property_type,description,rating,amenities,price_usd,image_url)
values
('Casa do Pátio','Lisbon','Portugal','Design hotel','A quiet design-led hideaway in Alfama.',4.9,array['Breakfast','Rooftop','Free Wi-Fi'],138,'https://images.unsplash.com/photo-1611892440504-42a792e24d32'),
('Memmo Príncipe Real','Lisbon','Portugal','Boutique hotel','A rooftop pool and thoughtful contemporary rooms.',5.0,array['Pool','Restaurant','City views'],216,'https://images.unsplash.com/photo-1566073771259-6a8506099945'),
('The Lumiares','Lisbon','Portugal','Apartment hotel','Apartment living in the heart of Bairro Alto.',4.9,array['Kitchen','Spa','Gym'],184,'https://images.unsplash.com/photo-1590490360182-c33d57733427'),
('Ace Hotel Kyoto','Kyoto','Japan','Design hotel','A creative base in central Kyoto.',4.8,array['Restaurant','Gym','Free Wi-Fi'],192,'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e')
on conflict do nothing;

insert into public.tour_guides (full_name,city,country,bio,languages,specialties,hourly_rate_usd,rating,is_verified)
values
('Inês Carvalho','Lisbon','Portugal','Neighbourhood storyteller and food lover.','{English,Portuguese}','{Food,Neighbourhoods,History}',48,5.0,true),
('Rui Mendes','Lisbon','Portugal','Architecture, hidden courtyards and history.','{English,Spanish}','{Architecture,History,Photography}',55,4.9,true),
('Sofia Almeida','Sintra','Portugal','Local guide for palaces and coastal trails.','{English,French}','{Palaces,Nature,Day trips}',62,5.0,true),
('Hana Mori','Kyoto','Japan','Tea culture, artisan lanes and quiet temples.','{English,Japanese}','{Culture,Food,Temples}',58,4.9,true)
on conflict do nothing;

insert into public.sightseeing_passes (name,city,country,description,category,duration,price_usd,image_url)
values
('Jerónimos Monastery — Skip the Line','Lisbon','Portugal','Timed entry to the Manueline landmark.','Landmarks & palaces','2 hours',19,'https://images.unsplash.com/photo-1555881400-74d7acaacd8b'),
('Sunset sail on the Tagus','Lisbon','Portugal','A small-group sunset cruise along the river.','Cruises & day trips','2 hours',34,'https://images.unsplash.com/photo-1500375592092-40eb2168fd21'),
('Kyoto Imperial Palace guided entry','Kyoto','Japan','A guided introduction to imperial Kyoto.','Landmarks & palaces','90 minutes',24,'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e')
on conflict do nothing;
