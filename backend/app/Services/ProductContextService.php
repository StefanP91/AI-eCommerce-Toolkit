<?php

namespace App\Services;

use Illuminate\Support\Str;

class ProductContextService
{
    private const TONES = ['professional', 'friendly', 'luxury', 'premium', 'technical', 'casual', 'funny'];

    private const GENERIC_CATEGORIES = ['general', ''];

    public function build(array $input): array
    {
        $rawName = trim((string) ($input['product_name']
            ?? ($input['manual_info'] ? Str::limit($input['manual_info'], 80, '') : 'Premium Product')));
        $name = $this->cleanProductName($rawName);

        $tone = $input['tone'] ?? 'professional';
        $category = $input['category'] ?? 'General';
        $country = $input['target_country'] ?? 'US';
        $useCategory = ! $this->isGenericCategory($category);

        $traits = $this->inferTraits($rawName.' '.$name);
        if (! empty($traits['preferred_name'])) {
            $name = $traits['preferred_name'];
        }
        $style = $this->toneStyle($tone);

        return [
            'name' => $name,
            'raw_name' => $rawName,
            'tone' => $tone,
            'category' => $category,
            'country' => $country,
            'use_category' => $useCategory,
            'traits' => $traits,
            'style' => $style,
            'title_suffix' => $traits['title_suffix'],
            'type_label' => $traits['type_label'],
        ];
    }

    /**
     * Turn keyword-stuffed / spammy titles into a short readable product name.
     */
    public function cleanProductName(?string $name, int $maxWords = 8): string
    {
        $name = trim((string) $name);
        if ($name === '') {
            return 'Premium Product';
        }

        $name = preg_replace('/[!?]{2,}/', ' ', $name) ?? $name;
        $name = preg_replace('/\b(buy now|click here|discount|best price|limited offer|free shipping|shop online|dupe|online)\b/iu', ' ', $name) ?? $name;
        $name = preg_replace('/\b(20\d{2}|best|cheap|sale)\b/iu', ' ', $name) ?? $name;
        $name = preg_replace('/\s+/', ' ', $name) ?? $name;
        $name = trim($name, " \t\n\r\0\x0B-_|,;:");

        $words = preg_split('/\s+/', $name, -1, PREG_SPLIT_NO_EMPTY) ?: [];
        $seen = [];
        $deduped = [];
        foreach ($words as $word) {
            $key = Str::lower(preg_replace('/[^a-z0-9]+/i', '', $word) ?? $word);
            if ($key === '' || isset($seen[$key])) {
                continue;
            }
            $seen[$key] = true;
            $deduped[] = $word;
        }

        if (count($deduped) > $maxWords) {
            $deduped = array_slice($deduped, 0, $maxWords);
        }

        $cleaned = trim(implode(' ', $deduped));
        if ($cleaned === '') {
            return 'Premium Product';
        }

        return Str::title(Str::lower($cleaned));
    }

    public function stripFieldLabels(string $text, array $context): string
    {
        $patterns = [
            '/\b'.preg_quote(ucfirst($context['tone']), '/').'\s+'.preg_quote($context['category'], '/').'\b/i',
            '/\b'.preg_quote(ucfirst($context['tone']), '/').'\s+General\b/i',
            '/\ba\s+'.preg_quote(ucfirst($context['tone']), '/').'\s+'.preg_quote($context['category'], '/').'\s+product\b/i',
            '/\b'.preg_quote(ucfirst($context['tone']), '/').'\s+'.preg_quote($context['category'], '/').'\s+with\b/i',
        ];

        foreach ($patterns as $pattern) {
            $text = preg_replace($pattern, $context['name'], $text);
        }

        if ($this->isGenericCategory($context['category'])) {
            $text = preg_replace('/\bGeneral\s+product\b/i', 'product', $text);
            $text = preg_replace('/\bBest General Deals\b/i', 'Best Deals', $text);
            $text = preg_replace('/\bBuy General Online\b/i', 'Shop Online', $text);
        }

        return trim(preg_replace('/\s+/', ' ', $text));
    }

    private function isGenericCategory(string $category): bool
    {
        return in_array(strtolower(trim($category)), self::GENERIC_CATEGORIES, true);
    }

    private function toneStyle(string $tone): array
    {
        return match ($tone) {
            'luxury' => ['adj' => 'elegant', 'verb' => 'elevate', 'feel' => 'sophisticated'],
            'premium' => ['adj' => 'premium', 'verb' => 'enhance', 'feel' => 'refined'],
            'friendly' => ['adj' => 'welcoming', 'verb' => 'brighten', 'feel' => 'warm and inviting'],
            'technical' => ['adj' => 'precision-engineered', 'verb' => 'optimize', 'feel' => 'reliable and efficient'],
            'casual' => ['adj' => 'stylish', 'verb' => 'upgrade', 'feel' => 'easy and practical'],
            'funny' => ['adj' => 'eye-catching', 'verb' => 'transform', 'feel' => 'fun and distinctive'],
            default => ['adj' => 'quality', 'verb' => 'improve', 'feel' => 'reliable and well-crafted'],
        };
    }

    private function inferTraits(string $name): array
    {
        $lower = strtolower($name);

        $rules = [
            ['keys' => ['wall light', 'wall lamp', 'sconce'], 'type' => 'wall light', 'suffix' => 'Modern Wall Lighting for Any Room', 'preferred' => 'Wall Light', 'features' => ['Easy wall-mount installation', 'Soft ambient illumination', 'Sleek space-saving design', 'Complements modern and classic interiors'], 'benefits' => ['Adds warmth without taking floor space', 'Creates a cozy atmosphere in any room', 'Simple to install in bedrooms, hallways, and living areas'], 'tags' => ['wall light', 'home lighting', 'ambient light', 'interior decor', 'wall lamp']],
            ['keys' => ['earbuds', 'earphones', 'headphones', 'headset'], 'type' => 'audio accessory', 'suffix' => 'Clear Sound for Everyday Listening', 'preferred' => 'Wireless Bluetooth Earbuds', 'features' => ['Clear balanced audio', 'Comfortable all-day fit', 'Reliable wireless connection', 'Compact portable design'], 'benefits' => ['Enjoy music and calls on the go', 'Stays comfortable during long sessions', 'Easy pairing with phones and laptops'], 'tags' => ['earbuds', 'audio', 'wireless audio', 'headphones', 'electronics']],
            ['keys' => ['yoga mat', 'exercise mat', 'pilates mat'], 'type' => 'fitness mat', 'suffix' => 'Stable Grip for Every Workout', 'preferred' => 'Non-Slip Yoga Mat', 'features' => ['Non-slip textured surface', 'Cushioned supportive thickness', 'Easy-clean durable material', 'Lightweight for home or studio use'], 'benefits' => ['Improves stability during yoga and pilates', 'Protects joints on hard floors', 'Simple to roll and store'], 'tags' => ['yoga mat', 'fitness', 'pilates', 'workout', 'home gym']],
            ['keys' => ['water bottle', 'insulated bottle', 'flask'], 'type' => 'drinkware', 'suffix' => 'Stay Hydrated On the Go', 'preferred' => 'Insulated Stainless Steel Water Bottle', 'features' => ['Insulated temperature control', 'Leak-resistant lid', 'Durable everyday build', 'Easy-carry design'], 'benefits' => ['Keeps drinks cold or hot longer', 'Fits gym, travel, and desk use', 'Reduces single-use plastic'], 'tags' => ['water bottle', 'drinkware', 'hydration', 'travel', 'gym']],
            ['keys' => ['usb-c', 'usb c', 'charging cable', 'charger cable'], 'type' => 'charging cable', 'suffix' => 'Fast Reliable Charging', 'preferred' => 'USB-C Fast Charging Cable', 'features' => ['Fast charge support', 'Durable cable construction', 'Broad device compatibility', 'Stable data transfer'], 'benefits' => ['Charges devices quickly', 'Built for daily plugging', 'Works across modern USB-C phones and accessories'], 'tags' => ['usb-c', 'charging cable', 'electronics', 'accessories', 'fast charge']],
            ['keys' => ['desk lamp', 'table lamp', 'led lamp'], 'type' => 'desk lamp', 'suffix' => 'Focused Light for Work and Study', 'preferred' => 'LED Desk Lamp', 'features' => ['Adjustable bright LED light', 'Eye-friendly illumination', 'Compact desk-friendly design', 'Energy-efficient operation'], 'benefits' => ['Reduces eye strain while working', 'Saves desk space', 'Low energy use for everyday lighting'], 'tags' => ['desk lamp', 'led', 'office', 'lighting', 'study']],
            ['keys' => ['green tea', 'tea bags', 'matcha'], 'type' => 'tea', 'suffix' => 'Fresh Flavor in Every Cup', 'preferred' => 'Organic Green Tea Bags', 'features' => ['Aromatic tea leaves', 'Convenient brew format', 'Smooth everyday flavor', 'Ideal for hot or iced tea'], 'benefits' => ['Easy daily tea ritual', 'Light refreshing taste', 'Simple to prepare at home or work'], 'tags' => ['green tea', 'tea', 'beverage', 'organic', 'wellness']],
            ['keys' => ['gaming chair', 'office chair', 'chair'], 'type' => 'chair', 'suffix' => 'Ergonomic Comfort for Long Sessions', 'preferred' => 'Ergonomic Chair', 'features' => ['Ergonomic lumbar support', 'Adjustable height and armrests', 'Breathable cushion material', 'Sturdy reinforced base'], 'benefits' => ['Reduces fatigue during long hours', 'Supports healthy posture', 'Built for daily comfort and durability'], 'tags' => ['chair', 'ergonomic', 'office furniture', 'comfort seating', 'home office']],
            ['keys' => ['mouse', 'keyboard', 'gaming'], 'type' => 'tech accessory', 'suffix' => 'High-Performance Gear for Daily Use', 'preferred' => null, 'features' => ['Responsive precision performance', 'Comfortable ergonomic design', 'Durable build for daily use', 'Plug-and-play compatibility'], 'benefits' => ['Boosts productivity and control', 'Designed for extended comfortable use', 'Reliable performance you can count on'], 'tags' => ['tech accessory', 'gaming gear', 'computer accessory', 'electronics', 'desk setup']],
            ['keys' => ['iphone', 'samsung', 'phone case', 'mobile case'], 'type' => 'mobile accessory', 'suffix' => 'Protection with Everyday Style', 'preferred' => 'Phone Case', 'features' => ['Shock-absorbing protection', 'Slim profile design', 'Precise cutouts for full access', 'Scratch-resistant finish'], 'benefits' => ['Keeps your device safe from drops', 'Maintains a sleek look', 'Easy to install and remove'], 'tags' => ['phone case', 'mobile accessory', 'device protection', 'smartphone', 'accessories']],
            ['keys' => ['smartwatch', 'watch'], 'type' => 'watch', 'suffix' => 'Style Meets Smart Functionality', 'preferred' => null, 'features' => ['Accurate timekeeping', 'Comfortable wrist fit', 'Durable everyday construction', 'Modern versatile design'], 'benefits' => ['Keeps you on schedule in style', 'Pairs with any outfit', 'Built for daily wear'], 'tags' => ['watch', 'wristwear', 'accessories', 'timepiece', 'fashion']],
            ['keys' => ['shirt', 'dress', 'jacket', 'pants', 'hoodie'], 'type' => 'apparel', 'suffix' => 'Comfortable Style for Everyday Wear', 'preferred' => null, 'features' => ['Soft breathable fabric', 'Tailored comfortable fit', 'Easy-care durable material', 'Versatile wardrobe staple'], 'benefits' => ['Looks great for any occasion', 'Comfortable all-day wear', 'Easy to style and maintain'], 'tags' => ['fashion', 'apparel', 'clothing', 'wardrobe', 'style']],
            ['keys' => ['lamp', 'light', 'led', 'bulb'], 'type' => 'lighting', 'suffix' => 'Bright Efficient Lighting Solution', 'preferred' => 'LED Lamp', 'features' => ['Energy-efficient illumination', 'Long-lasting performance', 'Even light distribution', 'Modern compact design'], 'benefits' => ['Lowers energy costs over time', 'Creates the perfect ambiance', 'Easy to integrate into any space'], 'tags' => ['lighting', 'led', 'home decor', 'energy efficient', 'interior']],
            ['keys' => ['bag', 'backpack', 'wallet'], 'type' => 'bag', 'suffix' => 'Practical Storage for Daily Life', 'preferred' => null, 'features' => ['Spacious organized compartments', 'Durable weather-resistant material', 'Comfortable carry design', 'Secure closures and pockets'], 'benefits' => ['Keeps essentials organized on the go', 'Built to handle daily use', 'Stylish and functional'], 'tags' => ['bag', 'accessories', 'travel', 'storage', 'everyday carry']],
        ];

        foreach ($rules as $rule) {
            foreach ($rule['keys'] as $key) {
                if ($this->nameContainsPhrase($lower, $key)) {
                    return [
                        'type_label' => $rule['type'],
                        'title_suffix' => $rule['suffix'],
                        'features' => $rule['features'],
                        'benefits' => $rule['benefits'],
                        'tags' => $rule['tags'],
                        'preferred_name' => $rule['preferred'],
                    ];
                }
            }
        }

        return [
            'type_label' => 'product',
            'title_suffix' => 'Premium Quality | Shop with Confidence',
            'features' => [
                'Thoughtfully designed for everyday use',
                'Reliable quality you can trust',
                'Great value for the price',
                'Fast and secure shipping available',
            ],
            'benefits' => [
                'Solves a real everyday need',
                'Built to last and perform well',
                'Backed by friendly customer support',
            ],
            'tags' => [Str::slug($name, ' '), 'shop online', 'bestseller', 'quality product', 'new arrival'],
            'preferred_name' => null,
        ];
    }

    private function nameContainsPhrase(string $haystack, string $needle): bool
    {
        $pattern = '/(?:^|[^a-z0-9])'.preg_quote($needle, '/').'(?:[^a-z0-9]|$)/i';

        return (bool) preg_match($pattern, $haystack);
    }
}
