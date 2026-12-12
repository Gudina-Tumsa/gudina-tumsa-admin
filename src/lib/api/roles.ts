/* eslint-disable  */
// @ts-nocheck

export interface RoleResponse {
    _id : string;
    name: string;
    description: string;
    permissions: string[];
    isSystem: boolean;
    userCount: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface RoleListResponse {
    data : {
        roles: RoleResponse[];
        total?: number;
        page?: number;
        limit?: number;
    }
}

export interface CreateRoleRequest {
    name: string;
    description?: string;
    permissions?: string[];
}

interface GetRolesRequest {
    page: number;
    limit: number;
}

interface ApiError {
    message: string;
    statusCode: number;
}

export const createRole = async (request: CreateRoleRequest, token: string): Promise<RoleResponse> => {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/role`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(request),
        });

        if (!response.ok) {
            const errorData: ApiError = await response.json();
            throw new Error(errorData.message || 'Failed to create role');
        }

        return await response.json();
    } catch (error) {
        console.error('Create role error:', error);
        throw error;
    }
}

export const deleteRole = async(id : string, token: string)  => {
    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_BASE_URL}/api/role/${id}`,
            {
                method : 'DELETE',
                headers : {
                    'Content-Type' : 'application/json',
                    'Authorization': `Bearer ${token}`,
                }
            }
        )

        if (!response.ok){
            const errorData : ApiError = await response.json();
            throw new Error(errorData.message || 'deleting role failed')
        }
    } catch (error) {
        console.error('Get role error:', error);
        throw error;
    }
}

export const getRoles = async (request: GetRolesRequest, token: string): Promise<RoleListResponse> => {
    try {
        const { page, limit } = request;

        const response = await fetch(
            `${process.env.NEXT_PUBLIC_BASE_URL}/api/role?page=${page}&limit=${limit}`,
            {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
            }
        );

        if (!response.ok) {
            const errorData: ApiError = await response.json();
            throw new Error(errorData.message || 'Getting categories failed');
        }

        const data: RoleListResponse = await response.json();
        return data;
    } catch (error) {
        console.error('Get categories error:', error);
        throw error;
    }
}


export interface UpdateRoleRequest {
    id: string;
    name: string;
    description?: string;
    permissions?: string[];
}

export const updateRoleApi = async (updatedEvent: UpdateRoleRequest, token: string)=> {

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/role/${updatedEvent.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({
                name: updatedEvent.name,
                description: updatedEvent.description,
                permissions: updatedEvent.permissions,

            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to update role');
        }

        return await response.json();
    } catch (error) {
        console.error('Error updating role:', error);
        throw error;
    }
}
