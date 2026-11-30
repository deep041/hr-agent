
const API_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

async function request(endpoint, options = {})
{
    const response = await fetch(`${ API_URL }${ endpoint }`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
    });

    const result = await response.json();

    if (!response.ok)
    {
        throw new Error(result.message || "Something went wrong.");
    }

    return result;
}

export const jobDescriptionService = {
    getAll()
    {
        return request("/api/job-descriptions");
    },

    getById(id)
    {
        return request(`/api/job-descriptions/${ id }`);
    },

    save(jobDescription)
    {
        return request("/api/job-descriptions", {
            method: "POST",
            body: JSON.stringify(jobDescription),
        });
    },

    delete(id)
    {
        return request(`/api/job-descriptions/${ id }`, {
            method: "DELETE",
        });
    },
};
