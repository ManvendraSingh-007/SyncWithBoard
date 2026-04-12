package database

import (
	"context"
	"log"
	"os"
	"time"
)

func RunMigration(filePath string) error {

	content, err := os.ReadFile(filePath)
	if err != nil {
		log.Printf("could not read file: %s", err)
		return err
	}

	ctx, cancel := context.WithTimeout(context.Background(), time.Second*5)
	defer cancel()

	// Execute the entire SQL script
	_, err = Pool.Exec(ctx, string(content))
	if err != nil {
		log.Printf("execution error: %s", err)
		return err
	}

	return nil
}
