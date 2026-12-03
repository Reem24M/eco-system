


export async function createPaymobIntention(data: {
    amount: number,
    currency: string,
    items: {
        name: string,
        amount: number,
        description: string,
        quantity: number
    }[],
    paymentMethods: [],
    specialReference: string;
    billing_data: {
        first_name: string;
        last_name: string;
        email: string;
        phone_number: string;
        apartment: string;
        floor: string;
        street: string;
        building: string;
        city: string;
        country: string;
        state: string;
    };
}) {
    const secretKey = process.env.PAYMOB_SECRET_KEY

    if (!secretKey) {
        throw new Error("PAYMOB_SECRET_KEY is missing");
    }
    const res = await fetch(`${process.env.PAYMOB_BASE_URL}/v1/intention/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${secretKey}`
        },
        body: JSON.stringify(data)
    })
    const result = await res.json();
    if (!res.ok) {
        throw new Error(result.message || 'Failed to create payment intention');
    }
    return result;
}