const API_URL = "http://localhost:8000";

export async function login(
  email: string,
  password: string
) {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || "Login failed"
    );
  }

  return data;
}

export async function signup(
  name: string,
  email: string,
  password: string
) {
  const response = await fetch(`${API_URL}/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name,
      email,
      password,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || "Signup failed"
    );
  }

  return data;
}

export async function getMyJobs() {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/jobs`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || "Failed to fetch jobs"
    );
  }

  return data;
}

export async function createJob(
  title: string,
  description: string
) {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/jobs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      title,
      description,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || "Failed to create job"
    );
  }

  return data;
}

export async function getJob(jobId: number) {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/jobs/${jobId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || "Failed to fetch job"
    );
  }

  return data;
}

export async function getJobResumes(jobId: number) {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/jobs/${jobId}/resumes`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
        data.message ||
        "Failed to fetch resumes"
    );
  }

  return data;
}

export async function uploadResume(
  jobId: number,
  candidateName: string,
  file: File
) {
  const token = localStorage.getItem("token");

  const formData = new FormData();

  formData.append("candidate_name", candidateName);
  formData.append("resume", file);

  const response = await fetch(
    `${API_URL}/jobs/${jobId}/upload`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
        data.message ||
        "Failed to upload resume"
    );
  }

  return data;
}

export async function evaluateResume(
  resumeId: number
) {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/resumes/${resumeId}/evaluate`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
        data.message ||
        "Failed to evaluate resume"
    );
  }

  return data;
}

export async function getResume(resumeId: number) {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/resumes/${resumeId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
        data.message ||
        "Failed to fetch resume"
    );
  }

  return data;
}