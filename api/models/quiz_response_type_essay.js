'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class quiz_response_type_essay extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.quiz,{foreignKey:'quiz_id',type:DataTypes.STRING})
    }
  }
  quiz_response_type_essay.init({
    question_id: DataTypes.INTEGER,
    quiz_id: DataTypes.STRING,
    question_text: DataTypes.TEXT,
    variables: DataTypes.JSON
  }, {
    sequelize,
    modelName: 'quiz_response_type_essay',
    tableName: 'quiz_response_type_essays'

  });
  return quiz_response_type_essay;
};