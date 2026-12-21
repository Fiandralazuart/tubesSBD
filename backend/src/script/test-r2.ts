import dotenv from "dotenv";
import {
	S3Client,
	ListObjectsV2Command,
	PutObjectCommand,
	GetObjectCommand,
	DeleteObjectCommand,
} from "@aws-sdk/client-s3";

dotenv.config();

const requiredEnv = [
	"R2_ACCOUNT_ID",
	"R2_ACCESS_KEY_ID",
	"R2_SECRET_ACCESS_KEY",
	"R2_BUCKET_NAME",
	"R2_ENDPOINT",
];

for (const key of requiredEnv) {
	if (!process.env[key]) {
		throw new Error(`Environment variable ${key} belum diisi`);
	}
}

const r2 = new S3Client({
	region: "auto",
	endpoint: process.env.R2_ENDPOINT,
	credentials: {
		accessKeyId: process.env.R2_ACCESS_KEY_ID!,
		secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
	},
});

const bucket = process.env.R2_BUCKET_NAME!;

async function testR2() {
	const testKey = `test/connection-test-${Date.now()}.txt`;

	try {
		console.log("1. Testing connection...");

		await r2.send(
			new ListObjectsV2Command({
				Bucket: bucket,
				MaxKeys: 1,
			}),
		);

		console.log("✅ Connection successful!");

		console.log("2. Testing upload...");

		await r2.send(
			new PutObjectCommand({
				Bucket: bucket,
				Key: testKey,
				Body: "RentHouse Cloudflare R2 connection test",
				ContentType: "text/plain",
			}),
		);

		console.log("✅ Upload successful!");

		console.log("3. Testing download...");

		const result = await r2.send(
			new GetObjectCommand({
				Bucket: bucket,
				Key: testKey,
			}),
		);

		const content = await result.Body?.transformToString();

		console.log("Downloaded content:", content);
		console.log("✅ Download successful!");

		console.log("4. Testing delete...");

		await r2.send(
			new DeleteObjectCommand({
				Bucket: bucket,
				Key: testKey,
			}),
		);

		console.log("✅ Delete successful!");

		console.log("\n🎉 All Cloudflare R2 tests passed!");
	} catch (error) {
		console.error("\n❌ R2 test failed:");
		console.error(error);
		process.exitCode = 1;
	} finally {
		r2.destroy();
	}
}

testR2();
