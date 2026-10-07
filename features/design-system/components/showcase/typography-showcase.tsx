import { Text } from "@/shared/components/ui";
import type { TypographyToken } from "@/shared/utils/design-tokens";

interface TypographyShowcaseProps {
    typography: TypographyToken[];
}

export function TypographyShowcase({ typography }: TypographyShowcaseProps) {
    return (
        <section className="space-y-8">
            <div>
                <Text variant="h2" weight="bold" className="mb-2 block">Typography</Text>
                <Text variant="base" intent="secondary">
                    Warm Bio-Digital Editorial hierarchy: expressive Noto Serif Georgian headlines paired with restrained Geist body copy and precise technical labels.
                </Text>
            </div>

            {/* Font Family Info */}
            <div className="bg-[var(--color-espresso)] rounded-2xl p-6 text-[var(--color-ivory)]">
                <Text variant="lg" weight="semibold" className="mb-4 block text-[var(--color-ivory)]">
                    Active Font Families
                </Text>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                        <Text variant="xs" weight="semibold" className="mb-2 block text-[var(--color-peach)] uppercase tracking-wider">
                            HEADINGS: NOTO SERIF GEORGIAN
                        </Text>
                        <Text variant="sm" className="block text-[var(--color-mist)] mb-3">
                            Hero display, editorial statement, section titles, card headings.
                        </Text>
                        <Text variant="2xl" weight="medium" className="font-serif block text-[var(--color-ivory)]">
                            Aa Bb Cc 123
                        </Text>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                        <Text variant="xs" weight="semibold" className="mb-2 block text-[var(--color-peach)] uppercase tracking-wider">
                            BODY: GEIST
                        </Text>
                        <Text variant="sm" className="block text-[var(--color-mist)] mb-3">
                            Primary body, descriptions, inputs, buttons, interface navigation.
                        </Text>
                        <Text variant="2xl" weight="regular" className="font-sans block text-[var(--color-ivory)]">
                            Aa Bb Cc 123
                        </Text>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                        <Text variant="xs" weight="semibold" className="mb-2 block text-[var(--color-citron)] uppercase tracking-wider">
                            TECHNICAL: GEIST MONO
                        </Text>
                        <Text variant="sm" className="block text-[var(--color-mist)] mb-3">
                            Eyebrows, biometric markers, camera scan coordinates.
                        </Text>
                        <Text variant="xl" weight="medium" className="font-mono block text-[var(--color-ivory)]">
                            0123 // LAT-LON
                        </Text>
                    </div>
                </div>
            </div>

            {/* Noto Serif Georgian Reference */}
            <div className="bg-white rounded-2xl shadow-sm border border-[var(--color-border)] p-6">
                <div className="flex flex-col md:flex-row items-start gap-6">
                    <div className="flex-1">
                        <Text variant="lg" weight="semibold" className="mb-2 block text-[var(--color-espresso)]">
                            Noto Serif Georgian Reference
                        </Text>
                        <Text variant="sm" intent="secondary" className="mb-4 block">
                            Expressive editorial serif designed for timeless literary elegance and human-first skin health storytelling.
                        </Text>
                        <div className="bg-[var(--color-cream)] rounded-xl p-6 border border-[var(--color-border)]">
                            <Text
                                variant="4xl"
                                className="font-serif text-[var(--color-espresso)] block mb-2"
                            >
                                A B C D E F G H I J K L M
                            </Text>
                            <Text
                                variant="4xl"
                                className="font-serif text-[var(--color-espresso)] block mb-3"
                            >
                                N O P Q R S T U V W X Y Z
                            </Text>
                            <Text
                                variant="2xl"
                                className="font-serif text-[var(--color-brown)] block mb-2"
                            >
                                a b c d e f g h i j k l m n o p q r s t u v w x y z
                            </Text>
                            <Text
                                variant="2xl"
                                className="font-serif text-[var(--color-brown-muted)] block"
                            >
                                0 1 2 3 4 5 6 7 8 9 & ( ) — · „ “
                            </Text>
                        </div>
                    </div>
                    <div className="w-full md:w-56 flex-shrink-0">
                        <div className="bg-[var(--color-forest)] text-[var(--color-ivory)] rounded-xl p-4 text-center">
                            <Text variant="xs" weight="semibold" className="mb-1 block text-[var(--color-citron)] uppercase tracking-wider">
                                FONT SPEC
                            </Text>
                            <Text weight="semibold" className="block text-[var(--color-ivory)]">
                                Noto Serif Georgian
                            </Text>
                            <Text variant="xs" className="mt-1 block text-[var(--color-mist)]">
                                Weights: 400, 500, 600, 700
                            </Text>
                        </div>
                        <div className="mt-3 space-y-1.5 px-2">
                            <Text variant="xs" intent="muted" className="block">Variable Google Font</Text>
                            <Text variant="xs" intent="muted" className="block">Heading text-wrap: balance</Text>
                            <Text variant="xs" intent="muted" className="block">Negative tracking on display</Text>
                            <Text variant="xs" intent="muted" className="block">Editorial line-heights (0.91–1.15)</Text>
                        </div>
                    </div>
                </div>
            </div>

            {/* Typography Scale Showcase */}
            <div className="bg-white rounded-2xl shadow-sm border border-[var(--color-border)] overflow-hidden">
                <div className="px-6 py-4 bg-[var(--color-cream)] border-b border-[var(--color-border)]">
                    <Text variant="sm" weight="semibold" className="text-[var(--color-espresso)]">
                        Production Type Scale & Classes
                    </Text>
                </div>
                {typography.map((type, index) => (
                    <div
                        key={type.name}
                        className={`p-6 ${index !== typography.length - 1 ? "border-b border-[var(--color-border)]" : ""
                            }`}
                    >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="flex-1 min-w-0 overflow-hidden">
                                <Text className={`mb-2 block ${type.className}`} intent="default">
                                    {type.sample}
                                </Text>
                            </div>
                            <div className="flex-shrink-0 lg:text-right">
                                <Text weight="semibold" className="block text-[var(--color-espresso)]">{type.name}</Text>
                                <Text variant="xs" intent="muted" className="font-mono mt-0.5 block">
                                    {type.size} / {type.weight} / {type.lineHeight}
                                </Text>
                                <Text variant="xs" className="mt-0.5 block text-[var(--color-peach)]">
                                    {type.note}
                                </Text>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
