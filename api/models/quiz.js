'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class quiz extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.hasOne(models.local_quiz,{foreignKey:'quiz_id',targetKey:'id',onDelete:"CASCADE"})
      this.hasOne(models.global_quiz,{foreignKey:'quiz_id',onDelete:"CASCADE"})
      this.hasMany(models.quiz_questions,{foreignKey:'quiz_id',onDelete:'SET NULL'})
      this.hasOne(models.quiz_settings,{foreignKey:'quiz_id',onDelete:'SET NULL'})
      this.hasMany(models.quiz_group,{foreignKey:'quiz_id',as:"groups",onDelete:"SET NULL"})
      this.hasMany(models.quiz_results,{foreignKey:'quiz_id'})
      this.hasMany(models.quiz_responses,{foreignKey:'quiz_id'})
      this.hasOne(models.quizSession,{foreignKey:'quiz_id'})

    }
  }
  quiz.init({
    type: DataTypes.STRING,
    preview_img: DataTypes.STRING,
    published: DataTypes.BOOLEAN,
    scheduled_start:DataTypes.DATE,
    scheduled_end:DataTypes.DATE    
  }, {
    sequelize,
    modelName: 'quiz',
    tableName: 'quizzes'

  });
  return quiz;
};