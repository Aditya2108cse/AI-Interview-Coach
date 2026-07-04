import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";

export default function Profile() {

    const [user, setUser] = useState(null);

    useEffect(() => {

        loadProfile();

    }, []);

    const loadProfile = async () => {

        try {

            const response = await api.get("/auth/profile");

            setUser(response.data);

        }

        catch(err){

            console.log(err);

        }

    };

    if(!user)

        return(

            <Layout>

                Loading...

            </Layout>

        );

    return(

        <Layout>

            <h1 className="text-4xl font-bold mb-10">

                My Profile

            </h1>

            <div className="bg-slate-800 rounded-xl p-10">

                <div className="flex gap-8">

                    <img
                        src="https://ui-avatars.com/api/?name=AI"
                        className="w-28 h-28 rounded-full"
                    />

                    <div>

                        <h2 className="text-3xl">

                            {user.name}

                        </h2>

                        <p>

                            {user.email}

                        </p>

                    </div>

                </div>

            </div>

        </Layout>

    );

}